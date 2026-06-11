'use client'

import { Coins, Flame } from 'lucide-react'
import type { PlayerState } from '@/lib/types'

interface CharacterStatsProps {
  player: PlayerState
}

export default function CharacterStats({ player }: CharacterStatsProps) {
  const xpPercent = Math.min(
    100,
    (player.currentXP / player.xpToNextLevel) * 100
  )
  const hpPercent = (player.hp / player.maxHp) * 100

  return (
    <div className="card p-5 flex flex-col gap-4">
      <h2 className="section-title">Character Stats</h2>

      <div className="flex items-center gap-3">
        <div className="level-badge">LV. {player.level}</div>
        <span className="text-[#6B5744] text-sm">{player.name}</span>
      </div>

      <div>
        <div className="flex justify-between text-xs text-[#6B5744] mb-1">
          <span>XP</span>
          <span>
            {player.currentXP} / {player.xpToNextLevel}
          </span>
        </div>
        <div className="stat-bar">
          <div
            className="stat-bar-fill xp-fill"
            style={{ width: `${xpPercent}%` }}
          />
        </div>
      </div>

      <div>
        <div className="flex justify-between text-xs text-[#6B5744] mb-1">
          <span>HP</span>
          <span>
            {player.hp} / {player.maxHp}
          </span>
        </div>
        <div className="stat-bar">
          <div
            className="stat-bar-fill hp-fill"
            style={{ width: `${hpPercent}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <Coins size={20} className="text-[#C8A96E]" />
          <span className="font-semibold text-[#2C1810]">
            {player.totalCredits}
          </span>
          <span className="text-sm text-[#6B5744]">Credits</span>
        </div>
        <div className="flex items-center gap-1.5 text-sm text-[#6B5744]">
          <Flame size={16} className="text-[#C8A96E]" />
          <span>
            <span className="font-semibold text-[#2C1810]">
              {player.currentStreak}
            </span>{' '}
            day streak
          </span>
        </div>
      </div>
    </div>
  )
}
