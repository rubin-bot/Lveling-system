'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { Goal, Task } from '@/lib/types'

const DIFFICULTIES: { value: Task['difficulty']; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
  { value: 'legendary', label: 'Legendary' },
]

interface QuestPanelProps {
  goals: Goal[]
  onAddTask: (
    title: string,
    difficulty: Task['difficulty'],
    goalId?: string
  ) => void
}

export default function QuestPanel({ goals, onAddTask }: QuestPanelProps) {
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [difficulty, setDifficulty] = useState<Task['difficulty']>('medium')
  const [goalId, setGoalId] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    onAddTask(title.trim(), difficulty, goalId || undefined)
    setTitle('')
    setDifficulty('medium')
    setGoalId('')
    setShowForm(false)
  }

  return (
    <div className="card p-5">
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          <Plus size={18} />
          Add New Quest
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <h2 className="section-title">New Quest</h2>

          <div>
            <label className="block text-sm text-[#6B5744] mb-1">
              Quest Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter quest objective..."
              className="input-field"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm text-[#6B5744] mb-2">
              Difficulty
            </label>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTIES.map((d) => (
                <label key={d.value} className="cursor-pointer">
                  <input
                    type="radio"
                    name="difficulty"
                    value={d.value}
                    checked={difficulty === d.value}
                    onChange={() => setDifficulty(d.value)}
                    className="sr-only"
                  />
                  <span
                    className={`pill-btn ${
                      difficulty === d.value ? 'pill-btn-active' : ''
                    }`}
                  >
                    {d.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {goals.length > 0 && (
            <div>
              <label className="block text-sm text-[#6B5744] mb-1">
                Link to Goal (optional)
              </label>
              <select
                value={goalId}
                onChange={(e) => setGoalId(e.target.value)}
                className="input-field"
              >
                <option value="">No goal</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex gap-2">
            <button type="submit" className="btn-primary flex-1">
              Accept Quest
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
