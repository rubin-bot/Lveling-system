export interface Task {
  id: string
  title: string
  difficulty: 'easy' | 'medium' | 'hard' | 'legendary'
  xpReward: number
  creditReward: number
  completed: boolean
  goalId?: string
  createdAt: string
  completedAt?: string
}

export interface Goal {
  id: string
  title: string
  description: string
  targetDate: string
  linkedTaskIds: string[]
  progressPercent: number
}

export interface ShopItem {
  id: string
  name: string
  description: string
  cost: number
  category: 'food' | 'rest' | 'entertainment' | 'comfort'
  purchased: boolean
  purchasedAt?: string
}

export interface PlayerState {
  name: string
  level: number
  currentXP: number
  xpToNextLevel: number
  totalCredits: number
  hp: number
  maxHp: number
  totalTasksCompleted: number
  currentStreak: number
  lastActiveDate: string
}

export type Difficulty = Task['difficulty']

export type ToastMessage = {
  id: string
  message: string
  type: 'success' | 'levelup'
}
