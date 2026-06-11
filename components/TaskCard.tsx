'use client'

import { Sparkles, Coins } from 'lucide-react'
import type { Task } from '@/lib/types'

const DIFFICULTY_STYLES: Record<
  Task['difficulty'],
  { bg: string; text: string; label: string }
> = {
  easy: { bg: '#D4EDDA', text: '#27AE60', label: 'Easy' },
  medium: { bg: '#FFF3CD', text: '#C8A96E', label: 'Medium' },
  hard: { bg: '#F8D7DA', text: '#C0392B', label: 'Hard' },
  legendary: { bg: '#E8D5F5', text: '#7B2FBE', label: 'Legendary' },
}

interface TaskCardProps {
  task: Task
  onComplete?: (taskId: string) => void
  completed?: boolean
}

export default function TaskCard({
  task,
  onComplete,
  completed = false,
}: TaskCardProps) {
  const style = DIFFICULTY_STYLES[task.difficulty]

  return (
    <div
      className={`card p-4 flex flex-col gap-3 ${completed ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3
          className={`font-medium text-[#2C1810] flex-1 ${
            completed ? 'line-through text-[#6B5744]' : ''
          }`}
        >
          {task.title}
        </h3>
        <span
          className="text-[11px] uppercase font-bold px-2.5 py-0.5 rounded-full shrink-0"
          style={{ backgroundColor: style.bg, color: style.text }}
        >
          {style.label}
        </span>
      </div>

      <div className="flex items-center gap-4 text-sm text-[#6B5744]">
        <span className="flex items-center gap-1">
          <Sparkles size={14} className="text-[#C8A96E]" />
          {task.xpReward} XP
        </span>
        <span className="flex items-center gap-1">
          <Coins size={14} className="text-[#C8A96E]" />
          {task.creditReward} Credits
        </span>
      </div>

      {!completed && onComplete && (
        <button
          onClick={() => onComplete(task.id)}
          className="btn-primary w-full mt-1"
        >
          Complete
        </button>
      )}
    </div>
  )
}
