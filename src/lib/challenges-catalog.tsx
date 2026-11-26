import type { ElementType } from "react";
import { Dumbbell, Droplets, Flame, Salad, Zap } from "lucide-react";
import { loggedOnLocalDate } from "@/lib/utils";
import type { DietFitState } from "@/lib/types";

export type ChallengeDefinition = {
  id: string;
  title: string;
  tagline: string;
  description: string;
  howItWorks: string[];
  durationDays: number;
  icon: ElementType;
  color: string;
  bg: string;
  /** ISO date (yyyy-MM-dd) the challenge becomes joinable. On/after this day
   *  the card is live, before it a locked "Opens MMM d" card shows instead.
   *  One live at a time keeps the cohort focused; the rest form a visible
   *  roadmap that builds anticipation. */
  opensOn: string;
  checkDay: (date: string, state: DietFitState) => boolean;
};

export const CHALLENGES: ChallengeDefinition[] = [
  {
    id: "protein-30",
    opensOn: "2026-11-17",
    title: "30-Day Protein",
    tagline: "Hit your daily protein target every day for 30 days.",
    description:
      "Consistent protein intake is the single biggest driver of muscle growth and fat loss. This challenge keeps you accountable for a full month.",
    howItWorks: [
      "Log your meals daily in the Diet tab",
      "Each day you hit 90%+ of your protein target counts",
      "Miss a day? Your streak resets but your progress stays",
    ],
    durationDays: 30,
    icon: Zap,
    color: "var(--accent)",
    bg: "rgba(242,132,58,0.10)",
    checkDay: (date, state) => {
      if (!state.nutritionTargets) return false;
      const logs = state.mealLogs.filter((m) => loggedOnLocalDate(m.loggedAt, date));
      const protein = logs.reduce((s, m) => s + m.estimatedNutrition.proteinG, 0);
      return protein >= state.nutritionTargets.proteinG * 0.9;
    },
  },
  {
    id: "workout-21",
    opensOn: "2026-12-13",
    title: "21-Day Consistency",
    tagline: "Complete at least 3 workouts per week for 3 weeks.",
    description:
      "21 days is the magic number for building lasting habits. Three weeks of consistent training rewires your routine permanently.",
    howItWorks: [
      "Complete any workout session (home or gym)",
      "Aim for at least 3 sessions per week",
      "Rest days are fine, just hit your weekly minimum",
    ],
    durationDays: 21,
    icon: Dumbbell,
    color: "var(--primary)",
    bg: "rgba(21,133,122,0.10)",
    checkDay: (date, state) =>
      state.workoutLogs.some((l) => l.sessionDate === date && l.completedSession),
  },
  {
    id: "no-rest-month",
    opensOn: "2027-04-13",
    title: "No Rest Month",
    tagline: "Log at least one workout every single day for 30 days.",
    description:
      "For the truly committed. Every single day for 30 days, no exceptions. Even a 10-minute walk counts as long as you log it.",
    howItWorks: [
      "Log a completed workout session every day",
      "Short sessions count. Just keep the streak alive",
      "One missed day ends the challenge",
    ],
    durationDays: 30,
    icon: Flame,
    color: "var(--primary-strong)",
    bg: "rgba(14,75,69,0.10)",
    checkDay: (date, state) =>
      state.workoutLogs.some((l) => l.sessionDate === date && l.completedSession),
  },
  {
    id: "hydration-7",
    opensOn: "2027-02-13",
    title: "Hydration Week",
    tagline: "Hit your daily water target 7 days in a row.",
    description:
      "Most people are chronically dehydrated without realizing it. One focused week of proper hydration can transform your energy and performance.",
    howItWorks: [
      "Log your water intake daily in the Diet tab",
      "Hit 90%+ of your daily water target each day",
      "All 7 days must be consecutive",
    ],
    durationDays: 7,
    icon: Droplets,
    color: "#3d9bef",
    bg: "rgba(61,155,239,0.12)",
    checkDay: (date, state) => {
      if (!state.nutritionTargets) return false;
      const log = state.waterLogs.find((l) => l.date === date);
      const targetMl = state.nutritionTargets.micros.waterL * 1000;
      return (log?.amountMl ?? 0) >= targetMl * 0.9;
    },
  },
  {
    id: "meal-streak-21",
    opensOn: "2027-01-13",
    title: "21-Day Meal Streak",
    tagline: "Log at least 3 meals every day for 21 days straight.",
    description:
      "Structured eating is the foundation of any nutrition plan. Three meals a day, logged for 21 days, builds the habit that makes everything else easier.",
    howItWorks: [
      "Log breakfast, lunch, and dinner (or any 3 meal types) each day",
      "Use the AI Coach to quickly log meals by describing them",
      "All 21 days must have 3+ logged meals",
    ],
    durationDays: 21,
    icon: Salad,
    color: "var(--forest)",
    bg: "rgba(31,163,131,0.12)",
    checkDay: (date, state) => {
      const count = new Set(
        state.mealLogs.filter((m) => loggedOnLocalDate(m.loggedAt, date)).map((m) => m.mealType),
      ).size;
      return count >= 3;
    },
  },
  {
    id: "fruits-30",
    opensOn: "2027-03-13",
    title: "Fruits Intake Challenge",
    tagline: "Include at least one fruit in your meals every day for 30 days.",
    description:
      "Fruits are nature's multivitamins, packed with fiber, antioxidants, and micronutrients most people are missing. 30 days to make them a non-negotiable.",
    howItWorks: [
      "Include any fruit in at least one meal per day",
      "Log it in the Diet tab and mention the fruit by name",
      "Smoothies, whole fruits, or fruit in recipes all count",
    ],
    durationDays: 30,
    icon: Flame,
    color: "var(--brand)",
    bg: "rgba(55,201,166,0.14)",
    checkDay: (date, state) => {
      const FRUITS =
        /\b(apple|banana|mango|orange|grape|papaya|guava|pomegranate|watermelon|strawberr|blueberr|pear|peach|plum|kiwi|pineapple|lemon|lime|cherry|cherries|fig|date|coconut|melon|avocado|berry|berries|fruit)\b/i;
      return state.mealLogs
        .filter((m) => loggedOnLocalDate(m.loggedAt, date))
        .some((m) => FRUITS.test(m.rawText) || m.parsedItems.some((item) => FRUITS.test(item.name)));
    },
  },
];

export function getChallengeDefinition(id: string): ChallengeDefinition | undefined {
  return CHALLENGES.find((c) => c.id === id);
}
