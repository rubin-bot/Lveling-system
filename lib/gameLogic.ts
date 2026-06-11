import type { Goal, PlayerState, Task } from './types'

export const XP_TABLE = {
  easy: 50,
  medium: 100,
  hard: 200,
  legendary: 400,
} as const

export const CREDIT_TABLE = {
  easy: 5,
  medium: 10,
  hard: 20,
  legendary: 50,
} as const

export function xpForNextLevel(level: number): number {
  return level * 1000
}

export function getTaskRewards(difficulty: Task['difficulty']): {
  xpReward: number
  creditReward: number
} {
  return {
    xpReward: XP_TABLE[difficulty],
    creditReward: CREDIT_TABLE[difficulty],
  }
}

function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0]
}

function getYesterdayDateString(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().split('T')[0]
}

export function updateStreak(player: PlayerState): PlayerState {
  const today = getTodayDateString()
  const yesterday = getYesterdayDateString()

  if (player.lastActiveDate === today) {
    return player
  }

  let newStreak = player.currentStreak
  if (player.lastActiveDate === yesterday) {
    newStreak += 1
  } else if (player.lastActiveDate === '') {
    newStreak = 1
  } else {
    newStreak = 1
  }

  return {
    ...player,
    currentStreak: newStreak,
    lastActiveDate: today,
  }
}

export function applyTaskCompletion(
  player: PlayerState,
  task: Task
): { player: PlayerState; leveledUp: boolean; xpGained: number; creditsGained: number } {
  let updated: PlayerState = {
    ...player,
    currentXP: player.currentXP + task.xpReward,
    totalCredits: player.totalCredits + task.creditReward,
    totalTasksCompleted: player.totalTasksCompleted + 1,
  }

  updated = updateStreak(updated)

  let leveledUp = false

  while (updated.currentXP >= updated.xpToNextLevel) {
    leveledUp = true
    const newLevel = updated.level + 1
    updated = {
      ...updated,
      level: newLevel,
      currentXP: updated.currentXP - updated.xpToNextLevel,
      xpToNextLevel: xpForNextLevel(newLevel),
    }
  }

  return {
    player: updated,
    leveledUp,
    xpGained: task.xpReward,
    creditsGained: task.creditReward,
  }
}

export function calculateGoalProgress(goal: Goal, tasks: Task[]): number {
  if (goal.linkedTaskIds.length === 0) return 0
  const linked = tasks.filter((t) => goal.linkedTaskIds.includes(t.id))
  if (linked.length === 0) return 0
  const completed = linked.filter((t) => t.completed).length
  return Math.round((completed / linked.length) * 100)
}

export function isToday(dateString: string): boolean {
  return dateString.split('T')[0] === getTodayDateString()
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
