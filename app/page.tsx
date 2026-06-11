'use client'

import { useCallback, useEffect, useState } from 'react'
import { ChevronDown, ChevronUp, Sword } from 'lucide-react'
import CharacterPortrait from '@/components/CharacterPortrait'
import CharacterStats from '@/components/CharacterStats'
import QuestPanel from '@/components/QuestPanel'
import TaskCard from '@/components/TaskCard'
import ToastContainer from '@/components/Toast'
import { generateId, isToday } from '@/lib/gameLogic'
import {
  addTask,
  completeTask,
  initializeStore,
  loadGoals,
  loadPlayer,
  loadTasks,
} from '@/lib/gameStore'
import type { Goal, PlayerState, Task, ToastMessage } from '@/lib/types'

export default function DashboardPage() {
  const [player, setPlayer] = useState<PlayerState | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [goals, setGoals] = useState<Goal[]>([])
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const [showCompleted, setShowCompleted] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    initializeStore()
    setPlayer(loadPlayer())
    setTasks(loadTasks())
    setGoals(loadGoals())
    setMounted(true)
  }, [])

  const addToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    setToasts((prev) => [...prev, { id: generateId(), message, type }])
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  function handleAddTask(
    title: string,
    difficulty: Task['difficulty'],
    goalId?: string
  ) {
    const result = addTask(title, difficulty, goalId)
    setTasks(result.tasks)
    setGoals(result.goals)
  }

  function handleComplete(taskId: string) {
    const result = completeTask(taskId)
    setPlayer(result.player)
    setTasks(result.tasks)
    setGoals(result.goals)

    if (result.xpGained > 0) {
      addToast(
        `+${result.xpGained} XP gained! +${result.creditsGained} Credits`
      )
    }

    if (result.leveledUp) {
      setTimeout(() => {
        addToast(
          `LEVEL UP! You are now Level ${result.player.level}`,
          'levelup'
        )
      }, 300)
    }
  }

  if (!mounted || !player) {
    return (
      <div className="flex items-center justify-center min-h-screen text-[#6B5744]">
        Loading...
      </div>
    )
  }

  const todayIncomplete = tasks.filter(
    (t) => !t.completed && isToday(t.createdAt)
  )
  const todayCompleted = tasks.filter(
    (t) => t.completed && t.completedAt && isToday(t.completedAt)
  )

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="font-cinzel text-2xl font-bold text-[#8B6914] uppercase tracking-widest mb-6 text-center">
        Hunter&apos;s Dashboard
      </h1>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-[40%] flex flex-col gap-4">
          <CharacterPortrait />
          <CharacterStats player={player} />
          <QuestPanel goals={goals} onAddTask={handleAddTask} />
        </div>

        <div className="lg:w-[60%] flex flex-col gap-4">
          <div className="flex items-center gap-2 mb-1">
            <Sword size={20} className="text-[#8B6914]" />
            <h2 className="section-title text-base">Daily Quests</h2>
          </div>

          {todayIncomplete.length === 0 ? (
            <div className="card p-6 text-center text-[#6B5744]">
              No active quests for today. Accept a new quest to begin!
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {todayIncomplete.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onComplete={handleComplete}
                />
              ))}
            </div>
          )}

          {todayCompleted.length > 0 && (
            <div className="mt-2">
              <button
                onClick={() => setShowCompleted(!showCompleted)}
                className="flex items-center gap-2 text-sm text-[#6B5744] font-semibold mb-3 hover:text-[#2C1810] transition-colors"
              >
                {showCompleted ? (
                  <ChevronUp size={16} />
                ) : (
                  <ChevronDown size={16} />
                )}
                Completed Today ({todayCompleted.length})
              </button>

              {showCompleted && (
                <div className="flex flex-col gap-3">
                  {todayCompleted.map((task) => (
                    <TaskCard key={task.id} task={task} completed />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}
