"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  getDay,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import { useDietFit } from "@/components/providers/dietfit-provider";
import { getCycleGoalHeadline, getCycleTargetWeightKg, getGoalCycle } from "@/lib/goal-cycle";
import { getNutritionForDate, getSessionForDate } from "@/lib/recommendations";
import { cn, startOfTodayIso } from "@/lib/utils";

type DayState = "done" | "rest" | "missed" | "future" | "pre";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const WEEK_STRIP_LABELS = ["M", "T", "W", "T", "F", "S", "S"];

function formatLoad(value: number) {
  return Number.isInteger(value) ? `${value}` : value.toFixed(1);
}

function formatKg(value: number) {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
}

export default function WorkoutPlanPage() {
  const { state, hydrated } = useDietFit();
  const todayIso = startOfTodayIso();
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(parseISO(todayIso)));
  const [selectedIso, setSelectedIso] = useState(todayIso);

  const profile = state.profile;
  const workoutPlan = state.workoutPlan;

  const cycle = useMemo(
    () => (profile ? getGoalCycle(profile, todayIso) : null),
    [profile, todayIso],
  );

  const workoutDateSet = useMemo(
    () => new Set(state.workoutLogs.map((log) => log.sessionDate)),
    [state.workoutLogs],
  );

  if (!hydrated) return null;
  if (!profile || !workoutPlan || !cycle) {
    return (
      <div className="px-4 pt-6 text-sm text-foreground/50">
        Finish onboarding to see your plan activity.
      </div>
    );
  }

  const inCycle = (iso: string) => iso >= cycle.startedOn && iso <= cycle.endsOn;

  const stateFor = (iso: string): DayState => {
    if (iso > todayIso) return "future";
    if (workoutDateSet.has(iso)) return "done";
    if (iso < cycle.startedOn) return "pre";
    const session = getSessionForDate(workoutPlan, iso);
    if (session?.isRestDay) return "rest";
    return "missed";
  };

  // ── Calendar grid for the viewed month ──
  const monthStart = startOfMonth(viewMonth);
  const monthDays = eachDayOfInterval({ start: monthStart, end: endOfMonth(viewMonth) });
  const leadingBlanks = getDay(monthStart);
  const canPrev = format(monthStart, "yyyy-MM") > format(parseISO(cycle.startedOn), "yyyy-MM");
  const canNext = format(monthStart, "yyyy-MM") < format(parseISO(todayIso), "yyyy-MM");

  // ── Selected-day detail ──
  const selectedState = stateFor(selectedIso);
  const selectedLoads = state.workoutLoadLogs
    .filter((log) => log.sessionDate === selectedIso)
    .sort((a, b) => a.exerciseName.localeCompare(b.exerciseName) || a.setNumber - b.setNumber);
  const selectedLog = state.workoutLogs.find((log) => log.sessionDate === selectedIso);
  const byExercise = new Map<string, { name: string; sets: typeof selectedLoads }>();
  for (const load of selectedLoads) {
    const entry = byExercise.get(load.exerciseId) ?? { name: load.exerciseName, sets: [] };
    entry.sets.push(load);
    byExercise.set(load.exerciseId, entry);
  }
  const exerciseGroups = Array.from(byExercise.values());

  // ── Heading ──
  const isMaintain = profile.primaryGoal === "maintain";
  const goalHeadline = getCycleGoalHeadline(profile, cycle.totalDays) ?? `Day ${cycle.dayNumber} of ${cycle.totalDays}`;
  const targetWeightKg = getCycleTargetWeightKg(profile);
  // Maintain has no target date to count toward, so swap the countdown subline
  // for a label that reads as a routine, not a deadline.
  const goalSubline = isMaintain
    ? "Maintenance baseline"
    : targetWeightKg !== null && targetWeightKg !== profile.weightKg
      ? `${profile.weightKg} kg to ${targetWeightKg} kg · Till ${format(parseISO(cycle.endsOn), "d MMM")}`
      : `Till ${format(parseISO(cycle.endsOn), "d MMM yyyy")}`;

  // ── Trajectory ──
  // Only shown when the user set a weight target. The chart stays honest about
  // what we actually know: the starting weight, the expected curve, and today's
  // position on that curve. The app does not log interim weigh-ins yet, so the
  // chart does not pretend to.
  const startKg = profile.weightKg;
  const hasWeightTarget = targetWeightKg !== null && targetWeightKg !== startKg;
  const progressRatio = Math.min(1, Math.max(0, cycle.rawDayNumber / Math.max(1, cycle.totalDays)));
  const expectedTodayKg = hasWeightTarget
    ? startKg + ((targetWeightKg as number) - startKg) * progressRatio
    : startKg;

  // ── This week's commitment ──
  const weekStart = startOfWeek(parseISO(todayIso), { weekStartsOn: 1 });
  const weekEnd = endOfWeek(parseISO(todayIso), { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
  const workoutsPlannedPerWeek = Math.max(
    1,
    workoutPlan.dailySessions.filter((session) => !session.isRestDay).length,
  );
  const workoutsDoneThisWeek = weekDays.filter((d) => workoutDateSet.has(format(d, "yyyy-MM-dd"))).length;
  const todayNutrition = getNutritionForDate(state.mealLogs, todayIso);
  const proteinTarget = state.nutritionTargets?.proteinG ?? 0;
  const calorieTarget = state.nutritionTargets?.calories ?? 0;
  const proteinNow = Math.round(todayNutrition.proteinG);
  const caloriesNow = Math.round(todayNutrition.calories);

  // ── Coach pre-filled prompt ──
  // The eyebrow invites the user to decide if they feel off, so the app does
  // not claim a verdict. The prompt starts from the user's point of view.
  const goalPhrase = hasWeightTarget
    ? `my goal of ${formatKg(targetWeightKg as number)} kg`
    : "my goal";
  const coachEyebrow = cycle.rawDayNumber <= 1 ? "New here? Ask your coach" : "Ask your coach if you feel off track";
  const coachPrompt =
    cycle.rawDayNumber <= 1
      ? `I'm just starting my ${cycle.totalDays}-day plan. Walk me through what matters most in the first two weeks.`
      : `I feel a bit off track from ${goalPhrase}. Look at my meals and workouts this week and tell me what to adjust.`;
  const coachHref = `/ai-chat?prompt=${encodeURIComponent(coachPrompt)}`;

  const backHref = { pathname: "/workout", query: { environment: profile.workoutEnvironment } };

  const cellClass: Record<DayState, string> = {
    done: "bg-primary text-white font-bold shadow-[0_4px_10px_rgba(21,133,122,0.3)]",
    rest: "bg-foreground/[0.05] text-foreground/40",
    missed: "text-foreground/45 ring-1 ring-inset ring-accent/35",
    future: "text-foreground/25",
    pre: "text-foreground/20",
  };

  return (
    <div className="min-h-screen bg-transparent px-4 pb-10 pt-[calc(0.75rem+var(--safe-top))]">
      <section className="mx-auto w-full max-w-[460px]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <Link
            href={backHref}
            className="flex items-center gap-1 text-[14px] font-semibold text-primary-strong transition active:scale-[0.97]"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </Link>
          <div className="rounded-full bg-primary-strong/8 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-primary-strong">
            Plan
          </div>
        </div>

        {/* Title + day marker */}
        <div className="mt-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Your program</p>
          <h1 className="mt-1.5 text-[30px] font-bold leading-[0.98] tracking-[-0.05em] text-foreground">
            {goalHeadline}
          </h1>
          <p className="mt-2 text-[13px] font-medium text-foreground/55">{goalSubline}</p>
          <div className="mt-3 flex items-center justify-between text-[13px] font-semibold text-foreground">
            {isMaintain ? (
              // No "of N", no %, no completion -- maintenance is a running
              // count, not a bar filling to a finish line.
              <span>Maintaining · Day {cycle.rawDayNumber}</span>
            ) : (
              <>
                <span>
                  {cycle.isComplete ? "Plan complete" : `Day ${cycle.dayNumber} of ${cycle.totalDays}`}
                </span>
                <span className="text-foreground/45">{Math.round(cycle.progress)}%</span>
              </>
            )}
          </div>
          {isMaintain ? null : (
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-foreground/8">
              <div
                className="h-full rounded-full bg-primary-strong transition-[width] duration-500"
                style={{ width: `${Math.round(cycle.progress)}%` }}
              />
            </div>
          )}
        </div>

        {/* Trajectory */}
        {hasWeightTarget && (
          <section className="mt-5 rounded-tile border border-foreground/7 bg-white p-4 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/45">
                  Trajectory
                </p>
                <p className="mt-1 text-[13px] font-semibold text-foreground">
                  Expected today <span className="tabular-nums">{formatKg(expectedTodayKg)} kg</span>
                </p>
              </div>
            </div>

            <TrajectoryChart
              startKg={startKg}
              targetKg={targetWeightKg as number}
              totalDays={cycle.totalDays}
              currentDay={cycle.rawDayNumber}
            />

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-semibold text-foreground/55">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-4 rounded-sm bg-primary/15" />
                On-track band
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0 w-4 border-t-2 border-dashed border-primary-strong/70" />
                Plan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-full bg-accent ring-1 ring-white" />
                Expected today
              </span>
            </div>

            {/* Coach prompt */}
            <Link
              href={coachHref}
              className="mt-4 flex items-center gap-2.5 rounded-chip bg-foreground/[0.04] p-3 text-left transition active:scale-[0.99]"
            >
              <div className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-primary-strong text-white">
                <MessageCircle className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-foreground/45">
                  {coachEyebrow}
                </p>
                <p className="mt-0.5 line-clamp-2 text-[12.5px] font-medium text-foreground/80">
                  &ldquo;{coachPrompt}&rdquo;
                </p>
                <p className="mt-0.5 text-[10px] text-foreground/40">Tap to edit before you send</p>
              </div>
              <ChevronRight className="h-4 w-4 flex-none text-primary-strong" />
            </Link>
          </section>
        )}

        {/* This week — teal card gives the screen rhythm. White content on a
            solid teal ground, today's chip stays orange so it still pops. */}
        <section className="mt-4 overflow-hidden rounded-tile bg-primary-strong p-4 text-white shadow-[0_10px_30px_-14px_rgba(21,133,122,0.55)]">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/60">This week</p>

          {/* Day strip (Mon→Sun) */}
          <div className="mt-3 grid grid-cols-7 gap-1">
            {weekDays.map((day, i) => {
              const iso = format(day, "yyyy-MM-dd");
              const isToday = iso === todayIso;
              const isDone = workoutDateSet.has(iso);
              return (
                <div
                  key={iso}
                  className={cn(
                    "flex flex-col items-center gap-0.5 rounded-[10px] px-1 py-1.5 text-[10px] font-bold uppercase tracking-[0.04em] tabular-nums",
                    isDone
                      ? "bg-white text-primary-strong"
                      : isToday
                        ? "bg-accent text-white ring-[1.5px] ring-inset ring-accent/80 shadow-[0_2px_8px_rgba(224,122,59,0.4)]"
                        : "bg-white/10 text-white/60",
                  )}
                >
                  <span className="text-[9px] opacity-70">{WEEK_STRIP_LABELS[i]}</span>
                  <span className="text-[13px] font-extrabold">{format(day, "d")}</span>
                </div>
              );
            })}
          </div>

          {/* Rings */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            <Ring
              onDark
              value={workoutsDoneThisWeek}
              target={workoutsPlannedPerWeek}
              displayValue={`${workoutsDoneThisWeek}/${workoutsPlannedPerWeek}`}
              unit="done"
              label="Workout days"
            />
            <Ring
              onDark
              value={proteinNow}
              target={proteinTarget || 1}
              displayValue={`${proteinNow}`}
              unit={proteinTarget > 0 ? `of ${Math.round(proteinTarget)} g` : "g today"}
              label="Protein today"
            />
            <Ring
              onDark
              value={caloriesNow}
              target={calorieTarget || 1}
              displayValue={caloriesNow >= 1000 ? `${(caloriesNow / 1000).toFixed(1)}k` : `${caloriesNow}`}
              unit={
                calorieTarget > 0
                  ? `of ${calorieTarget >= 1000 ? `${(calorieTarget / 1000).toFixed(1)}k` : `${calorieTarget}`}`
                  : "kcal"
              }
              label="Calories today"
            />
          </div>
        </section>

        {/* Calendar */}
        <section className="mt-4 rounded-tile border border-foreground/7 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => canPrev && setViewMonth((m) => addMonths(m, -1))}
              disabled={!canPrev}
              className="flex h-8 w-8 items-center justify-center rounded-full text-primary-strong transition active:scale-[0.94] disabled:opacity-25"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-[14px] font-bold tracking-[-0.02em] text-foreground">
              {format(viewMonth, "MMMM yyyy")}
            </span>
            <button
              type="button"
              onClick={() => canNext && setViewMonth((m) => addMonths(m, 1))}
              disabled={!canNext}
              className="flex h-8 w-8 items-center justify-center rounded-full text-primary-strong transition active:scale-[0.94] disabled:opacity-25"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-1">
            {WEEKDAYS.map((d, i) => (
              <div
                key={i}
                className="pb-1 text-center text-[10px] font-bold uppercase tracking-[0.08em] text-foreground/35"
              >
                {d}
              </div>
            ))}
            {Array.from({ length: leadingBlanks }, (_, i) => (
              <div key={`blank-${i}`} />
            ))}
            {monthDays.map((day) => {
              const iso = format(day, "yyyy-MM-dd");
              const st = stateFor(iso);
              const isToday = iso === todayIso;
              const isSelected = iso === selectedIso;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedIso(iso)}
                  className={cn(
                    "flex aspect-square items-center justify-center rounded-[11px] text-[13px] tabular-nums transition active:scale-[0.92]",
                    cellClass[st],
                    isToday && "ring-2 ring-accent ring-offset-1 ring-offset-white",
                    isSelected && !isToday && "ring-2 ring-primary-strong ring-offset-1 ring-offset-white",
                  )}
                >
                  {format(day, "d")}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-foreground/6 pt-3 text-[10px] font-medium text-foreground/55">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[5px] bg-primary" />
              Worked out
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[5px] bg-foreground/[0.08]" />
              Rest day
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[5px] ring-1 ring-inset ring-accent/45" />
              Missed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[5px] ring-2 ring-accent" />
              Today
            </span>
          </div>
        </section>

        {/* Selected day detail */}
        <div className="mt-4">
          <div className="flex items-baseline justify-between gap-3 px-1">
            <h2 className="text-[15px] font-bold tracking-[-0.02em] text-foreground">
              {format(parseISO(selectedIso), "EEEE, d MMM")}
            </h2>
            {selectedState === "done" ? (
              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-primary">Trained</span>
            ) : selectedState === "rest" ? (
              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-foreground/40">Rest day</span>
            ) : selectedState === "missed" ? (
              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-accent">Missed</span>
            ) : (
              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-foreground/35">Upcoming</span>
            )}
          </div>

          {selectedState === "done" ? (
            exerciseGroups.length > 0 ? (
              <div className="mt-3 grid gap-2">
                {exerciseGroups.map((group) => (
                  <div key={group.name} className="rounded-chip border border-foreground/7 bg-white px-4 py-3 shadow-card">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-bold text-foreground">{group.name}</p>
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                        {group.sets.length} {group.sets.length === 1 ? "set" : "sets"}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {group.sets.map((set) => (
                        <span
                          key={set.id}
                          className="rounded-[9px] bg-foreground/[0.04] px-2.5 py-1 text-[11px] font-semibold text-foreground/70 tabular-nums"
                        >
                          {set.reps ?? "–"}×{formatLoad(set.loadValue)}{set.loadUnit}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 rounded-chip border border-foreground/7 bg-white px-4 py-4 text-[13px] text-foreground/55 shadow-card">
                Session completed{selectedLog?.effort ? ` · ${selectedLog.effort} effort` : ""}. No individual sets were logged.
              </div>
            )
          ) : (
            <div className="mt-3 rounded-chip border border-foreground/7 bg-white px-4 py-4 text-[13px] text-foreground/55 shadow-card">
              {selectedState === "rest"
                ? "A scheduled rest day. Recovery is part of the plan."
                : selectedState === "missed"
                  ? "No workout logged on this day."
                  : selectedState === "pre"
                    ? "Before your plan started."
                    : "This day is still ahead. Keep going."}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Trajectory chart
// ─────────────────────────────────────────────────────────────────────────────

type TrajectoryChartProps = {
  startKg: number;
  targetKg: number;
  totalDays: number;
  currentDay: number;
};

function TrajectoryChart({ startKg, targetKg, totalDays, currentDay }: TrajectoryChartProps) {
  const VB_W = 348;
  const VB_H = 180;
  const PLOT_LEFT = 16;
  const PLOT_RIGHT = 324;
  const PLOT_TOP = 24;
  const PLOT_BOTTOM = 148;
  const PLOT_W = PLOT_RIGHT - PLOT_LEFT;
  const PLOT_H = PLOT_BOTTOM - PLOT_TOP;

  const gainingWeight = targetKg > startKg;
  const [lowEnd, highEnd] = gainingWeight ? [startKg, targetKg] : [targetKg, startKg];
  const padding = Math.max(1, Math.round((highEnd - lowEnd) * 0.2));
  const yMin = Math.floor(lowEnd - padding);
  const yMax = Math.ceil(highEnd + padding);
  const yRange = Math.max(1, yMax - yMin);

  const xFor = (day: number) => PLOT_LEFT + (Math.min(day, totalDays) / Math.max(1, totalDays)) * PLOT_W;
  const yFor = (kg: number) => PLOT_TOP + ((yMax - kg) / yRange) * PLOT_H;

  const startY = yFor(startKg);
  const endY = yFor(targetKg);
  const bandKg = 0.5;
  const upperStartY = yFor(startKg + (gainingWeight ? bandKg : -bandKg));
  const upperEndY = yFor(targetKg + (gainingWeight ? bandKg : -bandKg));
  const lowerStartY = yFor(startKg - (gainingWeight ? bandKg : -bandKg));
  const lowerEndY = yFor(targetKg - (gainingWeight ? bandKg : -bandKg));

  const progress = Math.min(1, Math.max(0, currentDay / Math.max(1, totalDays)));
  const expectedTodayKg = startKg + (targetKg - startKg) * progress;
  const todayX = xFor(currentDay);
  const todayY = yFor(expectedTodayKg);

  // Y gridlines at even values inside the range.
  const yGrid: number[] = [];
  for (let v = Math.ceil(yMin); v <= Math.floor(yMax); v++) {
    if (v !== yMin && v !== yMax && v % 2 === 0) yGrid.push(v);
  }

  // Week ticks: every 2 weeks if plan > 8 weeks, else every week.
  const weeks = Math.ceil(totalDays / 7);
  const tickEvery = weeks > 8 ? 2 : 1;
  const tickWeeks: number[] = [];
  for (let w = tickEvery; w * 7 <= totalDays; w += tickEvery) tickWeeks.push(w);

  return (
    <div className="mt-2">
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="none"
        className="block h-auto w-full"
        role="img"
        aria-label={`Weight plan from ${startKg} kg to ${targetKg} kg over ${totalDays} days.`}
      >
        {/* Horizontal gridlines */}
        {yGrid.map((v) => (
          <line
            key={v}
            x1={PLOT_LEFT}
            x2={PLOT_RIGHT}
            y1={yFor(v)}
            y2={yFor(v)}
            stroke="rgba(15,23,15,0.06)"
            strokeWidth={1}
          />
        ))}
        {yGrid.map((v) => (
          <text
            key={`y-${v}`}
            x={PLOT_LEFT - 4}
            y={yFor(v) + 3}
            textAnchor="end"
            className="fill-foreground/40"
            style={{ fontSize: 10, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}
          >
            {v}
          </text>
        ))}

        {/* On-track band */}
        <path
          d={`M ${PLOT_LEFT} ${upperStartY} L ${PLOT_RIGHT} ${upperEndY} L ${PLOT_RIGHT} ${lowerEndY} L ${PLOT_LEFT} ${lowerStartY} Z`}
          className="fill-primary/15"
        />

        {/* Expected line (dashed) */}
        <path
          d={`M ${PLOT_LEFT} ${startY} L ${PLOT_RIGHT} ${endY}`}
          className="stroke-primary-strong/70"
          strokeWidth={1.4}
          strokeDasharray="3 3"
          fill="none"
        />

        {/* Today vertical marker + solid filled dot */}
        {currentDay >= 1 && currentDay <= totalDays && (
          <>
            <line
              x1={todayX}
              x2={todayX}
              y1={PLOT_TOP}
              y2={PLOT_BOTTOM}
              className="stroke-accent"
              strokeWidth={1.4}
              strokeDasharray="2 3"
            />
            <circle
              cx={todayX}
              cy={todayY}
              r={5.5}
              className="fill-accent stroke-white"
              strokeWidth={2}
            />
          </>
        )}

        {/* Start and goal anchors */}
        <circle cx={PLOT_LEFT} cy={startY} r={2.5} className="fill-foreground/40" />
        <circle cx={PLOT_RIGHT} cy={endY} r={2.5} className="fill-foreground/40" />

        {/* Week ticks */}
        {tickWeeks.map((w) => (
          <g key={`wk-${w}`}>
            <line
              x1={xFor(w * 7)}
              x2={xFor(w * 7)}
              y1={PLOT_BOTTOM}
              y2={PLOT_BOTTOM + 4}
              stroke="rgba(15,23,15,0.3)"
              strokeWidth={1}
            />
            <text
              x={xFor(w * 7)}
              y={PLOT_BOTTOM + 15}
              textAnchor="middle"
              className="fill-foreground/45"
              style={{ fontSize: 10, fontWeight: 600 }}
            >
              W{w}
            </text>
          </g>
        ))}

        {/* X endpoint labels */}
        <text
          x={PLOT_LEFT}
          y={PLOT_BOTTOM + 29}
          textAnchor="start"
          className="fill-foreground/60"
          style={{ fontSize: 10, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}
        >
          {startKg} kg
        </text>
        <text
          x={PLOT_RIGHT}
          y={PLOT_BOTTOM + 29}
          textAnchor="end"
          className="fill-foreground/60"
          style={{ fontSize: 10, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}
        >
          {targetKg} kg
        </text>
      </svg>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Ring (progress ring with centered label)
// ─────────────────────────────────────────────────────────────────────────────

type RingProps = {
  value: number;
  target: number;
  displayValue: string;
  unit: string;
  label: string;
  /**
   * Flip to the inverted palette: white/cream strokes and text for use on a
   * dark/teal surface. Default is the light surface variant.
   */
  onDark?: boolean;
};

function Ring({ value, target, displayValue, unit, label, onDark = false }: RingProps) {
  const pct = Math.min(1, Math.max(0, target > 0 ? value / target : 0));
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct);

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-1 rounded-chip px-1 py-3",
        onDark ? "bg-white/[0.08]" : "bg-foreground/[0.02]",
      )}
    >
      <div className="relative">
        <svg viewBox="0 0 76 76" className="block h-[76px] w-[76px]">
          <circle
            cx={38}
            cy={38}
            r={radius}
            className={cn("fill-none", onDark ? "stroke-white/20" : "stroke-foreground/10")}
            strokeWidth={8}
          />
          <circle
            cx={38}
            cy={38}
            r={radius}
            className={cn("fill-none", onDark ? "stroke-white" : "stroke-primary-strong")}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%", transition: "stroke-dashoffset 500ms ease" }}
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center tabular-nums">
          <span
            className={cn(
              "text-[14px] font-extrabold leading-none",
              onDark ? "text-white" : "text-foreground",
            )}
          >
            {displayValue}
          </span>
          <span
            className={cn(
              "mt-0.5 text-[9px] font-semibold uppercase tracking-[0.04em]",
              onDark ? "text-white/60" : "text-foreground/45",
            )}
          >
            {unit}
          </span>
        </div>
      </div>
      <p
        className={cn(
          "mt-1 text-[11.5px] font-bold",
          onDark ? "text-white" : "text-foreground",
        )}
      >
        {label}
      </p>
    </div>
  );
}
