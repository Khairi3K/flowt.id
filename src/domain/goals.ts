import type { Goal, GoalContribution } from "./types";

export type GoalProgress = { savedMinor: number; remainingMinor: number; percent: number; complete: boolean; overdue: boolean; monthlyNeededMinor: number | null };

export function goalProgress(goal: Goal, contributions: readonly GoalContribution[], today: string): GoalProgress {
  const savedMinor = contributions.filter((item) => item.goalId === goal.id).reduce((sum, item) => sum + item.amountMinor, 0);
  if (!Number.isSafeInteger(savedMinor)) throw new RangeError("Total setoran melebihi batas bilangan aman.");
  const remainingMinor = Math.max(0, goal.targetAmountMinor - savedMinor);
  const complete = remainingMinor === 0;
  const overdue = Boolean(goal.dueDate && goal.dueDate < today && !complete);
  let monthlyNeededMinor: number | null = null;
  if (goal.dueDate && !complete && !overdue) {
    const [ty, tm] = today.split("-").map(Number);
    const [dy, dm] = goal.dueDate.split("-").map(Number);
    const months = Math.max(1, (dy! - ty!) * 12 + dm! - tm! + 1);
    const needed = (BigInt(remainingMinor) + BigInt(months) - BigInt(1)) / BigInt(months);
    monthlyNeededMinor = Number(needed);
  }
  const percent = complete ? 100 : Number((BigInt(savedMinor) * BigInt(10_000) / BigInt(goal.targetAmountMinor))) / 100;
  return { savedMinor, remainingMinor, percent, complete, overdue, monthlyNeededMinor };
}

