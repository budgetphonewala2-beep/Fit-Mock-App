import 'dart:async';
import 'dart:collection';
import 'dart:io' show Platform;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';
import 'package:image_picker/image_picker.dart';
import 'package:package_info_plus/package_info_plus.dart';
import 'package:url_launcher/url_launcher.dart';

import '../bridge/bridge.dart';
import '../bridge/web_channel.dart';
import '../config/env.dart';
import '../services/notifications_service.dart';
import 'bridge_bootstrap.dart';

class ShellWebView extends StatefulWidget {
  const ShellWebView({super.key});

  @override
  State<ShellWebView> createState() => _ShellWebViewState();
}

class _ShellWebViewState extends State<ShellWebView>
    with WidgetsBindingObserver {
  InAppWebViewController? _controller;
  final _picker = ImagePicker();
  PullToRefreshController? _pullToRefresh;

  // True until the first page has loaded. Until then the launch cover (same
  // teal and mark as the native launch screen) stays up, so opening the app
  // goes splash -> page with no blank frame and no stock spinner in between.
  bool _launching = true;
  bool _errored = false;
  Timer? _launchCoverTimeout;
  String? _bootstrapJs;

  StreamSubscription<Map<String, dynamic>>? _notifTapSub;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);

    _pullToRefresh = PullToRefreshController(
      settings: PullToRefreshSettings(color: const Color(0xFFF97316)),
      onRefresh: () async {
        if (Platform.isAndroid) {
          await _controller?.reload();
        } else {
          final url = await _controller?.getUrl();
          if (url != null) {
            await _controller?.loadUrl(urlRequest: URLRequest(url: url));
          }
        }
      },
    );

    _prepareBootstrap();
    // Never hold the cover forever if a load stalls without an error.
    _launchCoverTimeout = Timer(const Duration(seconds: 10), _endLaunch);

    _notifTapSub =
        NotificationsService.instance.notificationTaps.listen((payload) {
      WebChannel.instance.emit('notification.opened', payload);
    });
  }

  Future<void> _prepareBootstrap() async {
    final info = await PackageInfo.fromPlatform();
    if (!mounted) return;
    setState(() {
      _bootstrapJs = bridgeBootstrapFor(
        platform: Platform.isIOS ? 'ios' : 'android',
        version: info.version,
      );
    });
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _launchCoverTimeout?.cancel();
    _notifTapSub?.cancel();
    final controller = _controller;
    if (controller != null) WebChannel.instance.detach(controller);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      WebChannel.instance.emit('app.foreground');
      unawaited(_recoverIfBlank());
    } else if (state == AppLifecycleState.paused) {
      WebChannel.instance.emit('app.background');
    }
  }

  void _endLaunch() {
    _launchCoverTimeout?.cancel();
    if (mounted && _launching) setState(() => _launching = false);
  }

  /// Coming back from another app. iOS may have killed the WebView's content
  /// process while Fitmonk was in the background, which leaves a blank white
  /// page that never repaints by itself. If the page has nothing rendered (or
  /// doesn't answer at all), load it again.
  Future<void> _recoverIfBlank() async {
    final controller = _controller;
    if (controller == null || _errored || _launching) return;
    try {
      final count = await controller
          .evaluateJavascript(
              source: 'document.body ? document.body.childElementCount : 0')
          .timeout(const Duration(seconds: 2));
      if (count is num && count > 0) return;
    } catch (_) {
      // No answer: the content process is gone. Fall through to reload.
    }
    debugPrint('[shell] blank page after resume, reloading');
    await _reloadPage();
  }

  /// Reloads the current page, or the app's start page when there is no
  /// committed URL to go back to.
  Future<void> _reloadPage() async {
    final controller = _controller;
    if (controller == null) return;
    final current = await controller.getUrl();
    if (current == null ||
        current.scheme == 'about' ||
        current.toString().isEmpty) {
      await controller.loadUrl(urlRequest: URLRequest(url: WebUri(Env.shellUrl)));
    } else {
      await controller.reload();
    }
  }

  Future<bool> _onWillPop() async {
    final controller = _controller;
    if (controller == null) return true;
    if (!await controller.canGoBack()) return true;

    // Peek at what going back would land on. If it's about:blank, an
    // external OAuth handoff, or anything else outside the site, exit the
    // app rather than showing a blank/half-loaded page.
    final history = await controller.getCopyBackForwardList();
    final currentIndex = history?.currentIndex;
    final list = history?.list;
    if (history == null || currentIndex == null || list == null || currentIndex <= 0) {
      return true;
    }
    final prevUrl = list[currentIndex - 1].url;
    if (prevUrl == null ||
        prevUrl.scheme == 'about' ||
        !Env.isInternalUrl(prevUrl)) {
      return true;
    }

    await controller.goBack();
    return false;
  }

  /// Handles photo and video inputs natively. The plugin's default chooser
  /// starts the camera without a file to save into (its file provider is
  /// missing), so a shot taken from it never reached the page.
  /// - `<input capture>` (diet camera button): straight to the camera.
  /// - Other image/video inputs (Coach attach): a small sheet to take a photo
  ///   or pick from the gallery. The gallery uses Android's photo picker,
  ///   which needs no photo permission.
  /// Anything else (documents) keeps the default chooser.
  Future<ShowFileChooserResponse?> _onShowFileChooser(
    InAppWebViewController controller,
    ShowFileChooserRequest request,
  ) async {
    final types = request.acceptTypes.where((t) => t.isNotEmpty).toList();
    final wantsImage = types.isEmpty || types.any((t) => t.startsWith('image/'));
    final wantsVideo = types.any((t) => t.startsWith('video/'));
    if (!wantsImage && !wantsVideo) {
      return ShowFileChooserResponse(handledByClient: false);
    }

    try {
      final source = request.isCaptureEnabled && wantsImage
          ? _MediaSource.camera
          : await _askMediaSource(allowCamera: wantsImage);
      final XFile? file;
      switch (source) {
        case null:
          file = null;
        case _MediaSource.camera:
          file = await _picker.pickImage(
            source: ImageSource.camera,
            // The page compresses again before upload; this just keeps the
            // file small enough to pass through the WebView quickly.
            maxWidth: 2048,
            maxHeight: 2048,
            imageQuality: 90,
          );
        case _MediaSource.gallery:
          file = wantsImage && wantsVideo
              ? await _picker.pickMedia(maxWidth: 2048, maxHeight: 2048, imageQuality: 90)
              : wantsVideo
                  ? await _picker.pickVideo(source: ImageSource.gallery)
                  : await _picker.pickImage(
                      source: ImageSource.gallery,
                      maxWidth: 2048,
                      maxHeight: 2048,
                      imageQuality: 90,
                    );
      }
      return ShowFileChooserResponse(
        handledByClient: true,
        filePaths: file == null ? null : [Uri.file(file.path).toString()],
      );
    } catch (e) {
      debugPrint('[shell] media pick failed: $e');
      return ShowFileChooserResponse(handledByClient: true, filePaths: null);
    }
  }

  Future<_MediaSource?> _askMediaSource({required bool allowCamera}) {
    if (!mounted) return Future.value(null);
    return showModalBottomSheet<_MediaSource>(
      context: context,
      showDragHandle: true,
      builder: (sheetContext) => SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (allowCamera)
              ListTile(
                leading: const Icon(Icons.photo_camera_outlined),
                title: const Text('Take photo'),
                onTap: () => Navigator.pop(sheetContext, _MediaSource.camera),
              ),
            ListTile(
              leading: const Icon(Icons.photo_library_outlined),
              title: const Text('Choose from gallery'),
              onTap: () => Navigator.pop(sheetContext, _MediaSource.gallery),
            ),
            const SizedBox(height: 8),
          ],
        ),
      ),
    );
  }

  Future<NavigationActionPolicy> _shouldOverride(
    InAppWebViewController controller,
    NavigationAction action,
  ) async {
    final uri = action.request.url;
    if (uri == null) return NavigationActionPolicy.ALLOW;

    // Only top-level navigations are "leaving the app". iOS reports every
    // iframe load here too (Android doesn't): Firebase Auth's hidden
    // firebaseapp.com iframe, video embeds, payment widgets. Kicking those to
    // Safari opened the browser on its own at startup and broke the page.
    if (action.isForMainFrame == false) return NavigationActionPolicy.ALLOW;

    // In-page schemes stay in the WebView.
    const inPage = {'http', 'https', 'about', 'blob', 'data', 'javascript'};
    if (!inPage.contains(uri.scheme)) {
      // mailto:, tel:, sms:, itms-apps:, whatsapp: … go to the OS.
      unawaited(_openExternal(uri));
      return NavigationActionPolicy.CANCEL;
    }
    if (uri.scheme != 'http' && uri.scheme != 'https') {
      return NavigationActionPolicy.ALLOW;
    }

    final parsed = Uri.tryParse(uri.rawValue);
    if (parsed != null && !Env.isInternalUrl(parsed)) {
      unawaited(_openExternal(uri));
      return NavigationActionPolicy.CANCEL;
    }

    return NavigationActionPolicy.ALLOW;
  }

  /// `target="_blank"` links and `window.open`. Without a handler iOS drops
  /// them silently (legal-page links, Calendly, store links did nothing).
  /// Same rule as navigation: our own pages open in place, anything else in
  /// the OS browser. Never creates a second WebView.
  Future<bool> _onCreateWindow(
    InAppWebViewController controller,
    CreateWindowAction action,
  ) async {
    final uri = action.request.url;
    if (uri == null || uri.rawValue.isEmpty || uri.scheme == 'about') return false;
    final parsed = Uri.tryParse(uri.rawValue);
    if ((uri.scheme == 'http' || uri.scheme == 'https') &&
        parsed != null &&
        Env.isInternalUrl(parsed)) {
      await controller.loadUrl(urlRequest: URLRequest(url: uri));
    } else if (uri.scheme != 'blob' && uri.scheme != 'data' && uri.scheme != 'javascript') {
      unawaited(_openExternal(uri));
    }
    return false;
  }

  /// Retry after a failed load. A failed *first* load never commits a URL,
  /// so `reload()` would just reload about:blank (iOS) — go back to the app.
  Future<void> _retry() => _reloadPage();

  Future<void> _openExternal(WebUri uri) async {
    final parsed = Uri.tryParse(uri.rawValue);
    if (parsed == null) return;
    final launched =
        await launchUrl(parsed, mode: LaunchMode.externalApplication);
    if (!launched) debugPrint('Failed to open external url: $uri');
  }

  @override
  Widget build(BuildContext context) {
    if (_bootstrapJs == null) {
      // While PackageInfo resolves, keep showing the launch screen.
      return const _LaunchCover();
    }

    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) async {
        if (didPop) return;
        final shouldPop = await _onWillPop();
        if (!context.mounted) return;
        // The shell is the root route, so Navigator.pop() leaves the Activity
        // alive with nothing rendered — Android paints that as a black screen
        // that survives a relaunch (Android resumes the same empty Activity).
        // SystemNavigator.pop() signals Android to finish the Activity so the
        // next launch starts a fresh shell.
        if (shouldPop) await SystemNavigator.pop();
      },
      child: Scaffold(
        // Let the WebView keep its full height when the keyboard opens so
        // window.visualViewport shrinks — useKeyboardInset on the web side
        // reads that to hide the bottom nav while typing.
        resizeToAvoidBottomInset: false,
        // Transparent scaffold so the WebView can paint under the status
        // bar. The body itself has the sand gradient (globals.css) that
        // reaches edge-to-edge, which is what shows under the system bar
        // instead of a flat cream strip.
        backgroundColor: Colors.transparent,
        // Reserve only the bottom strip (Android nav / iOS home indicator)
        // for the OS. The top is free for the WebView: each page already
        // uses env(safe-area-inset-top) via --safe-top for its own content
        // padding, so content still sits below the status bar while the
        // page background paints through it.
        body: SafeArea(
          top: false,
          bottom: true,
          child: Stack(
            children: [
              InAppWebView(
                initialUrlRequest: URLRequest(url: WebUri(Env.shellUrl)),
                pullToRefreshController: _pullToRefresh,
                // Installed before any page script runs, so the web app sees
                // window.FitmonkBridge on its very first render instead of
                // only after onLoadStop (which fires after hydration and
                // made the first paint take the web-only code paths).
                initialUserScripts: UnmodifiableListView<UserScript>([
                  UserScript(
                    source: _bootstrapJs!,
                    injectionTime: UserScriptInjectionTime.AT_DOCUMENT_START,
                    forMainFrameOnly: true,
                  ),
                ]),
                initialSettings: InAppWebViewSettings(
                  javaScriptEnabled: true,
                  transparentBackground: true,
                  allowsInlineMediaPlayback: true,
                  mediaPlaybackRequiresUserGesture: false,
                  useShouldOverrideUrlLoading: true,
                  supportZoom: false,
                  useHybridComposition: true,
                  // The platform token lets the server pick the right store
                  // wording on first paint. iPadOS asks for desktop sites by
                  // default (a "Macintosh" UA with no "iPad"), so force the
                  // mobile content mode too.
                  applicationNameForUserAgent:
                      'FitmonkShell/1.0 FitmonkPlatform/${Platform.isIOS ? 'ios' : 'android'}',
                  preferredContentMode: UserPreferredContentMode.MOBILE,
                  // iOS: edge-swipe to go back, the native equivalent of the
                  // Android back button handled in PopScope below.
                  allowsBackForwardNavigationGestures: true,
                  // iOS: keep the WebView from adding its own safe-area inset
                  // on top of the SafeArea this widget already applies.
                  contentInsetAdjustmentBehavior:
                      ScrollViewContentInsetAdjustmentBehavior.NEVER,
                  isInspectable: kDebugMode,
                  useOnShowFileChooser: true,
                  // Route target=_blank / window.open through onCreateWindow.
                  supportMultipleWindows: true,
                  javaScriptCanOpenWindowsAutomatically: true,
                ),
                onShowFileChooser: _onShowFileChooser,
                onCreateWindow: _onCreateWindow,
                onWebViewCreated: (controller) {
                  _controller = controller;
                  WebChannel.instance.attach(controller);

                  controller.addJavaScriptHandler(
                    handlerName: '_fitmonkBridge',
                    callback: (args) async {
                      if (args.length < 2) {
                        return {
                          '__bridge_error': true,
                          'code': 'bad_args',
                          'message': 'expected [method, params]',
                        };
                      }
                      final method = args[0] as String;
                      final rawParams = args[1];
                      final params = rawParams is Map
                          ? rawParams.cast<String, dynamic>()
                          : <String, dynamic>{};
                      return await Bridge.instance.handle(method, params);
                    },
                  );
                },
                onLoadStart: (_, __) {
                  WebChannel.instance.markPageLoading();
                  if (mounted && _errored) setState(() => _errored = false);
                },
                onLoadStop: (controller, url) async {
                  _pullToRefresh?.endRefreshing();
                  // Fallback for documents the user script missed; the
                  // bootstrap is idempotent.
                  await controller.evaluateJavascript(source: _bootstrapJs!);
                  await WebChannel.instance.markPageReady();
                  _endLaunch();
                },
                onReceivedError: (controller, request, error) {
                  _pullToRefresh?.endRefreshing();
                  if (!(request.isForMainFrame ?? false)) return;
                  // A navigation we cancelled on purpose (external links
                  // handed to the OS, a tap that superseded a load) reports
                  // as an error on iOS (NSURLErrorCancelled, -999). It's not
                  // a failure, so don't cover the page with the offline
                  // screen.
                  if (error.type == WebResourceErrorType.CANCELLED) return;
                  _endLaunch();
                  if (mounted) setState(() => _errored = true);
                },
                onPermissionRequest: (controller, request) async {
                  // Grant camera/mic/geo prompts inline; the web app is trusted.
                  return PermissionResponse(
                    resources: request.resources,
                    action: PermissionResponseAction.GRANT,
                  );
                },
                // iOS kills the WebView's content process under memory
                // pressure (often while another app is open), which leaves a
                // white page. Load it again straight away.
                onWebContentProcessDidTerminate: Platform.isIOS
                    ? (_) {
                        debugPrint('[shell] web content process ended, reloading');
                        unawaited(_reloadPage());
                      }
                    : null,
                shouldOverrideUrlLoading: _shouldOverride,
                onConsoleMessage: (_, msg) {
                  if (kDebugMode) debugPrint('[web] ${msg.message}');
                },
              ),
              // No native spinner after launch: the web app shows its own
              // teal loader between screens.
              Positioned.fill(
                child: IgnorePointer(
                  ignoring: !_launching,
                  child: AnimatedOpacity(
                    opacity: _launching && !_errored ? 1 : 0,
                    duration: const Duration(milliseconds: 220),
                    child: const _LaunchCover(),
                  ),
                ),
              ),
              if (_errored) _ErrorOverlay(onRetry: _retry),
            ],
          ),
        ),
      ),
    );
  }
}

class _ErrorOverlay extends StatelessWidget {
  const _ErrorOverlay({required this.onRetry});
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Positioned.fill(
      child: ColoredBox(
        color: Colors.white,
        child: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.wifi_off, size: 40, color: Colors.black45),
                const SizedBox(height: 12),
                const Text(
                  'Couldn\'t reach Fitmonk',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Check your connection and try again.',
                  style: TextStyle(color: Colors.black54),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 16),
                FilledButton(onPressed: onRetry, child: const Text('Retry')),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

enum _MediaSource { camera, gallery }

/// The native launch screen, drawn in Flutter: brand teal with the centred
/// mark at the same size (288pt) as ios/Runner LaunchImage. Covers the gap
/// between the OS splash and the web app's first paint.
class _LaunchCover extends StatelessWidget {
  const _LaunchCover();

  @override
  Widget build(BuildContext context) {
    return const ColoredBox(
      color: Color(0xFF0E4B45),
      child: Center(
        child: Image(
          image: AssetImage('assets/icons/splash.png'),
          width: 288,
          height: 288,
        ),
      ),
    );
  }
}
