"use client";

import { useMemo, useState } from "react";
import { Share2, Trophy } from "lucide-react";
import { useDietFit } from "@/components/providers/dietfit-provider";
import { CELEBRATION_CHALLENGE_COMPLETED, parseScopedCelebrationCode } from "@/lib/achievements";
import { getChallengeDefinition } from "@/lib/challenges-catalog";
import { nativeBridge } from "@/lib/native-bridge";
import { renderChallengeShareCard } from "@/lib/share-cards";
import { challengeShareText } from "@/lib/share-text";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { startOfTodayIso } from "@/lib/utils";

const EXIT_MS = 280;

/**
 * Fires the moment the Challenges tab sees an enrollment cross the finish
 * line (the full challenge duration elapsed and every checkDay passed).
 * Scoped by challenge id so each completed challenge lands its own takeover.
 */
export function ChallengeCompleted() {
  const { state, currentCelebration, dismissCelebration } = useDietFit();
  const [exiting, setExiting] = useState(false);

  const scope = useMemo(() => {
    if (currentCelebration?.tier !== "takeover") return null;
    const parsed = parseScopedCelebrationCode(currentCelebration.code);
    if (!parsed || parsed.code !== CELEBRATION_CHALLENGE_COMPLETED) return null;
    return parsed.scopeKey;
  }, [currentCelebration]);

  const challenge = useMemo(
    () => (scope ? getChallengeDefinition(scope) : undefined),
    [scope],
  );

  const completedDays = useMemo(() => {
    if (!challenge) return 0;
    const enrollment = state.challengeEnrollments.find((e) => e.challengeId === challenge.id);
    if (!enrollment) return challenge.durationDays;
    // Elapsed in days since the enrolment started, capped at the duration --
    // this is what the detail sheet shows and what the share card reads.
    const elapsed =
      differenceInCalendarDays(
        parseISO(startOfTodayIso()),
        parseISO(enrollment.startedAt),
      ) + 1;
    return Math.min(challenge.durationDays, Math.max(0, elapsed));
  }, [challenge, state.challengeEnrollments]);

  if (!scope || !challenge) return null;

  const Icon = challenge.icon;

  function dismiss() {
    setExiting(true);
    window.setTimeout(() => {
      setExiting(false);
      dismissCelebration();
    }, EXIT_MS);
  }

  async function share() {
    if (!challenge) return;
    const text = challengeShareText(challenge.title);
    const subject = `${challenge.title} | Fitmonk`;
    try {
      const image = await renderChallengeShareCard({
        title: challenge.title,
        completedDays,
        color: challenge.color,
        userName: state.profile?.name?.split(" ")[0],
      });
      await nativeBridge.device.shareImage({
        text,
        subject,
        image,
        filename: `fitmonk-${challenge.id}`,
      });
    } catch {
      await nativeBridge.device.share({ text, subject }).catch(() => null);
    }
    dismiss();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${challenge.title} complete. You finished the challenge.`}
      className="fixed inset-0 z-[70] overflow-hidden"
      style={{
        background: "var(--teal-stage)",
        color: "var(--cream)",
        animation: exiting
          ? `fm-fade-out ${EXIT_MS}ms ease-out both`
          : "fm-fade-in 260ms ease-out both",
      }}
    >
      {/* Challenge color washes the top glow so each win carries its own
          palette, not a generic brand green. The deeper teal below keeps the
          card family readable against the other day-scoped takeovers. */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-150px] h-[560px] w-[560px] -translate-x-1/2 rounded-full blur-[6px]"
        style={{ background: `radial-gradient(circle, ${challenge.color}66, transparent 62%)` }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[-200px] left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full"
        style={{ background: "radial-gradient(circle,rgba(55,201,166,.20),transparent 64%)" }}
      />

      {/* Breathing rings share the slow signature of the other day-scoped
          takeovers so the three read as siblings. */}
      {[0, 2.75].map((delay) => (
        <div
          key={delay}
          aria-hidden
          className="cb-decor pointer-events-none absolute left-1/2 top-[42%] h-[230px] w-[230px] -ml-[115px] -mt-[115px] rounded-full"
          style={{
            border: "1.5px solid",
            borderColor: delay === 0 ? `${challenge.color}80` : "rgba(245,241,232,.16)",
            animation: `cb-breathe 5.5s ease-in-out ${delay}s infinite`,
          }}
        />
      ))}

      <button
        type="button"
        onClick={dismiss}
        aria-label="Close"
        className="cb-motion absolute z-20 flex h-11 w-11 items-center justify-center rounded-full"
        style={{
          top: "max(54px, calc(var(--safe-top) + 18px))",
          right: 18,
          background: "rgba(245,241,232,.1)",
          animation: "fm-fade-in .5s ease 1.4s both",
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" stroke="rgba(245,241,232,.7)" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      </button>

      <div
        className="absolute inset-0 z-10 flex flex-col items-center justify-center px-[30px] text-center"
        style={{ paddingBottom: "calc(150px + env(safe-area-inset-bottom))" }}
      >
        <div
          className="cb-motion inline-flex flex-none items-center gap-1.5 rounded-full border px-4 py-2 font-display text-[12px] font-extrabold tracking-[0.14em]"
          style={{
            background: `${challenge.color}22`,
            borderColor: `${challenge.color}80`,
            color: "var(--mint-light)",
            animation: "fm-fade-in .6s ease both",
          }}
        >
          <Trophy className="h-3.5 w-3.5" />
          CHALLENGE COMPLETE
        </div>

        <div
          className="cb-motion relative mt-[34px] h-[172px] w-[172px] flex-none"
          style={{ animation: "cb-settle .8s cubic-bezier(.2,.8,.3,1) .1s both" }}
        >
          <div
            className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-full"
            style={{
              background: `radial-gradient(circle at 30% 30%, ${challenge.color}, ${challenge.color} 55%, rgba(0,0,0,0.25) 110%)`,
              boxShadow: `0 22px 58px ${challenge.color}66`,
            }}
          >
            <Icon className="h-[86px] w-[86px] text-white" strokeWidth={2.2} />
            <div
              aria-hidden
              className="cb-decor absolute left-0 top-0 h-full w-[40%]"
              style={{
                background:
                  "linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.35),rgba(255,255,255,0))",
                animation: "cb-sweep 5s ease-in-out 1.6s infinite",
              }}
            />
          </div>
        </div>

        <h2
          className="cb-motion mt-[34px] flex-none font-display font-black uppercase"
          style={{
            fontSize: 36,
            lineHeight: 0.98,
            letterSpacing: "-0.035em",
            animation: "fm-rise .6s cubic-bezier(.2,.8,.3,1) .3s both",
          }}
        >
          {challenge.title}
        </h2>

        <p
          className="cb-motion mt-4 max-w-[302px] flex-none text-[16px] leading-[1.45]"
          style={{ color: "rgba(245,241,232,.64)", animation: "fm-rise .55s ease .45s both" }}
        >
          {completedDays} of {challenge.durationDays} days done. You finished what you started.
        </p>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-3 px-6"
        style={{ paddingBottom: "calc(24px + env(safe-area-inset-bottom))" }}
      >
        <button
          type="button"
          onClick={share}
          className="cb-motion flex w-full max-w-[322px] items-center justify-center gap-2 rounded-full font-display text-[17px] font-extrabold transition active:scale-[0.98]"
          style={{
            height: 56,
            background: "var(--brand)",
            color: "var(--teal-deep)",
            boxShadow: "0 14px 30px rgba(55,201,166,.4)",
            animation: "fm-rise .55s cubic-bezier(.2,.8,.3,1) .75s both",
          }}
        >
          <Share2 className="h-4 w-4" />
          Share this win
        </button>
        <button
          type="button"
          onClick={dismiss}
          className="cb-motion font-display text-[13px] font-semibold tracking-[0.12em] uppercase transition active:opacity-70"
          style={{
            color: "rgba(245,241,232,.6)",
            animation: "fm-fade-in .5s ease .95s both",
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}
