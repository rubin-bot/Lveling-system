'use client'

import { useEffect, useState } from 'react'
import { ChevronDown, ChevronUp, Target } from 'lucide-react'
import { calculateGoalProgress } from '@/lib/gameLogic'
import {
  addGoal,
  initializeStore,
  loadGoals,
  loadTasks,
} from '@/lib/gameStore'
import type { Goal, Task } from '@/lib/types'

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [targetDate, setTargetDate] = useState('')
  const [expandedGoals, setExpandedGoals] = useState<Set<string>>(new Set())
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    initializeStore()
    setGoals(loadGoals())
    setTasks(loadTasks())
    setMounted(true)
  }, [])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !targetDate) return
    const updated = addGoal(title.trim(), description.trim(), targetDate)
    setGoals(updated)
    setTitle('')
    setDescription('')
    setTargetDate('')
  }

  function toggleExpanded(goalId: string) {
    setExpandedGoals((prev) => {
      const next = new Set(prev)
      if (next.has(goalId)) {
        next.delete(goalId)
      } else {
        next.add(goalId)
      }
      return next
    })
  }

  function getLinkedTasks(goal: Goal): Task[] {
    return tasks.filter((t) => goal.linkedTaskIds.includes(t.id))
  }

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen text-[#6B5744]">
        Loading...
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="font-cinzel text-2xl font-bold text-[#8B6914] uppercase tracking-widest mb-6 text-center">
        Long-Range Objectives
      </h1>

      <form onSubmit={handleSubmit} className="card p-5 mb-6 flex flex-col gap-4">
        <h2 className="section-title">New Objective</h2>

        <div>
          <label className="block text-sm text-[#6B5744] mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What do you want to achieve?"
            className="input-field"
          />
        </div>

        <div>
          <label className="block text-sm text-[#6B5744] mb-1">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your long-range goal..."
            className="input-field min-h-[80px] resize-y"
          />
        </div>

        <div>
          <label className="block text-sm text-[#6B5744] mb-1">
            Target Date
          </label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="input-field"
          />
        </div>

        <button type="submit" className="btn-primary">
          Create Objective
        </button>
      </form>

      {goals.length === 0 ? (
        <div className="card p-6 text-center text-[#6B5744]">
          <Target size={32} className="mx-auto mb-2 text-[#D4C5A9]" />
          No objectives yet. Set your first long-range goal above.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {goals.map((goal) => {
            const progress = calculateGoalProgress(goal, tasks)
            const linked = getLinkedTasks(goal)
            const isExpanded = expandedGoals.has(goal.id)

            return (
              <div key={goal.id} className="card p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-[#2C1810]">{goal.title}</h3>
                  <span className="text-xs text-[#6B5744] shrink-0">
                    Target: {new Date(goal.targetDate).toLocaleDateString()}
                  </span>
                </div>

                {goal.description && (
                  <p className="text-sm text-[#6B5744]">{goal.description}</p>
                )}

                <div>
                  <div className="flex justify-between text-xs text-[#6B5744] mb-1">
                    <span>Progress</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="stat-bar">
                    <div
                      className="stat-bar-fill xp-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#6B5744]">
                    {linked.length} linked task{linked.length !== 1 ? 's' : ''}
                  </span>
                  <button
                    onClick={() => toggleExpanded(goal.id)}
                    className="flex items-center gap-1 text-sm font-semibold text-[#8B6914] hover:text-[#2C1810] transition-colors"
                  >
                    View Tasks
                    {isExpanded ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <div className="border-t border-[#D4C5A9] pt-3 mt-1">
                    {linked.length === 0 ? (
                      <p className="text-sm text-[#6B5744] italic">
                        No tasks linked yet. Link quests from the dashboard.
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-2">
                        {linked.map((task) => (
                          <li
                            key={task.id}
                            className={`text-sm flex items-center gap-2 ${
                              task.completed
                                ? 'line-through text-[#6B5744]'
                                : 'text-[#2C1810]'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                task.completed ? 'bg-[#27AE60]' : 'bg-[#C8A96E]'
                              }`}
                            />
                            {task.title}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
