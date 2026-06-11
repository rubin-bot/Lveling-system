import {
  applyTaskCompletion,
  calculateGoalProgress,
  generateId,
  getTaskRewards,
  xpForNextLevel,
} from './gameLogic'
import type { Goal, PlayerState, ShopItem, Task } from './types'

const KEYS = {
  player: 'sl_player',
  tasks: 'sl_tasks',
  goals: 'sl_goals',
  shop: 'sl_shop',
} as const

function isBrowser(): boolean {
  return typeof window !== 'undefined'
}

function readJSON<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJSON<T>(key: string, value: T): void {
  if (!isBrowser()) return
  localStorage.setItem(key, JSON.stringify(value))
}

export function getDefaultPlayer(): PlayerState {
  return {
    name: 'Hunter',
    level: 1,
    currentXP: 0,
    xpToNextLevel: xpForNextLevel(1),
    totalCredits: 0,
    hp: 100,
    maxHp: 100,
    totalTasksCompleted: 0,
    currentStreak: 0,
    lastActiveDate: '',
  }
}

export function getDefaultShopItems(): ShopItem[] {
  return [
    {
      id: generateId(),
      name: 'Cheat Meal',
      description: 'One guilt-free indulgent meal of your choice',
      cost: 30,
      category: 'food',
      purchased: false,
    },
    {
      id: generateId(),
      name: 'Netflix Evening',
      description: '2 hours of guilt-free streaming',
      cost: 50,
      category: 'entertainment',
      purchased: false,
    },
    {
      id: generateId(),
      name: 'Sleep In',
      description: 'Skip your morning alarm once',
      cost: 40,
      category: 'rest',
      purchased: false,
    },
    {
      id: generateId(),
      name: 'Gaming Session',
      description: '2 hours of gaming guilt-free',
      cost: 60,
      category: 'entertainment',
      purchased: false,
    },
    {
      id: generateId(),
      name: 'Takeout Order',
      description: 'Order food instead of cooking',
      cost: 25,
      category: 'food',
      purchased: false,
    },
    {
      id: generateId(),
      name: 'Nap Pass',
      description: 'Guilt-free 30 minute nap',
      cost: 20,
      category: 'rest',
      purchased: false,
    },
  ]
}

export function loadPlayer(): PlayerState {
  return readJSON(KEYS.player, getDefaultPlayer())
}

export function savePlayer(player: PlayerState): void {
  writeJSON(KEYS.player, player)
}

export function loadTasks(): Task[] {
  return readJSON<Task[]>(KEYS.tasks, [])
}

export function saveTasks(tasks: Task[]): void {
  writeJSON(KEYS.tasks, tasks)
}

export function loadGoals(): Goal[] {
  return readJSON<Goal[]>(KEYS.goals, [])
}

export function saveGoals(goals: Goal[]): void {
  writeJSON(KEYS.goals, goals)
}

export function loadShop(): ShopItem[] {
  const items = readJSON<ShopItem[] | null>(KEYS.shop, null)
  if (!items || items.length === 0) {
    const defaults = getDefaultShopItems()
    saveShop(defaults)
    return defaults
  }
  return items
}

export function saveShop(items: ShopItem[]): void {
  writeJSON(KEYS.shop, items)
}

export function initializeStore(): void {
  if (!isBrowser()) return
  if (!localStorage.getItem(KEYS.player)) savePlayer(getDefaultPlayer())
  if (!localStorage.getItem(KEYS.tasks)) saveTasks([])
  if (!localStorage.getItem(KEYS.goals)) saveGoals([])
  loadShop()
}

export function addTask(
  title: string,
  difficulty: Task['difficulty'],
  goalId?: string
): { tasks: Task[]; goals: Goal[] } {
  const rewards = getTaskRewards(difficulty)
  const task: Task = {
    id: generateId(),
    title,
    difficulty,
    xpReward: rewards.xpReward,
    creditReward: rewards.creditReward,
    completed: false,
    goalId,
    createdAt: new Date().toISOString(),
  }

  const tasks = [...loadTasks(), task]
  saveTasks(tasks)

  let goals = loadGoals()
  if (goalId) {
    goals = goals.map((g) =>
      g.id === goalId
        ? {
            ...g,
            linkedTaskIds: [...g.linkedTaskIds, task.id],
            progressPercent: calculateGoalProgress(
              { ...g, linkedTaskIds: [...g.linkedTaskIds, task.id] },
              tasks
            ),
          }
        : g
    )
    saveGoals(goals)
  }

  return { tasks, goals }
}

export function completeTask(taskId: string): {
  player: PlayerState
  tasks: Task[]
  goals: Goal[]
  leveledUp: boolean
  xpGained: number
  creditsGained: number
} {
  const tasks = loadTasks()
  const taskIndex = tasks.findIndex((t) => t.id === taskId)
  if (taskIndex === -1) {
    const player = loadPlayer()
    return {
      player,
      tasks,
      goals: loadGoals(),
      leveledUp: false,
      xpGained: 0,
      creditsGained: 0,
    }
  }

  const task = tasks[taskIndex]
  if (task.completed) {
    return {
      player: loadPlayer(),
      tasks,
      goals: loadGoals(),
      leveledUp: false,
      xpGained: 0,
      creditsGained: 0,
    }
  }

  const updatedTask: Task = {
    ...task,
    completed: true,
    completedAt: new Date().toISOString(),
  }

  const updatedTasks = [...tasks]
  updatedTasks[taskIndex] = updatedTask
  saveTasks(updatedTasks)

  const { player, leveledUp, xpGained, creditsGained } = applyTaskCompletion(
    loadPlayer(),
    task
  )
  savePlayer(player)

  const goals = loadGoals().map((g) => ({
    ...g,
    progressPercent: calculateGoalProgress(g, updatedTasks),
  }))
  saveGoals(goals)

  return {
    player,
    tasks: updatedTasks,
    goals,
    leveledUp,
    xpGained,
    creditsGained,
  }
}

export function addGoal(
  title: string,
  description: string,
  targetDate: string
): Goal[] {
  const goal: Goal = {
    id: generateId(),
    title,
    description,
    targetDate,
    linkedTaskIds: [],
    progressPercent: 0,
  }
  const goals = [...loadGoals(), goal]
  saveGoals(goals)
  return goals
}

export function purchaseShopItem(itemId: string): {
  player: PlayerState
  shop: ShopItem[]
  success: boolean
  itemName?: string
} {
  const shop = loadShop()
  const itemIndex = shop.findIndex((i) => i.id === itemId)
  if (itemIndex === -1) {
    return { player: loadPlayer(), shop, success: false }
  }

  const item = shop[itemIndex]
  const player = loadPlayer()

  if (item.purchased || player.totalCredits < item.cost) {
    return { player, shop, success: false }
  }

  const updatedPlayer: PlayerState = {
    ...player,
    totalCredits: player.totalCredits - item.cost,
  }
  savePlayer(updatedPlayer)

  const updatedShop = [...shop]
  updatedShop[itemIndex] = {
    ...item,
    purchased: true,
    purchasedAt: new Date().toISOString(),
  }
  saveShop(updatedShop)

  return {
    player: updatedPlayer,
    shop: updatedShop,
    success: true,
    itemName: item.name,
  }
}
