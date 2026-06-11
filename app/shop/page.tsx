'use client'

import { useCallback, useEffect, useState } from 'react'
import { Coins } from 'lucide-react'
import ToastContainer from '@/components/Toast'
import { generateId } from '@/lib/gameLogic'
import {
  initializeStore,
  loadPlayer,
  loadShop,
  purchaseShopItem,
} from '@/lib/gameStore'
import type { PlayerState, ShopItem, ToastMessage } from '@/lib/types'

const CATEGORY_LABELS: Record<ShopItem['category'], string> = {
  food: 'Food',
  rest: 'Rest',
  entertainment: 'Entertainment',
  comfort: 'Comfort',
}

export default function ShopPage() {
  const [player, setPlayer] = useState<PlayerState | null>(null)
  const [shop, setShop] = useState<ShopItem[]>([])
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    initializeStore()
    setPlayer(loadPlayer())
    setShop(loadShop())
    setMounted(true)
  }, [])

  const addToast = useCallback((message: string) => {
    setToasts((prev) => [...prev, { id: generateId(), message, type: 'success' }])
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  function handlePurchase(itemId: string) {
    const result = purchaseShopItem(itemId)
    if (result.success && result.itemName) {
      setPlayer(result.player)
      setShop(result.shop)
      addToast(`Purchased: ${result.itemName}`)
    }
  }

  if (!mounted || !player) {
    return (
      <div className="flex items-center justify-center min-h-screen text-[#6B5744]">
        Loading...
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="font-cinzel text-2xl font-bold text-[#8B6914] uppercase tracking-widest mb-2 text-center">
        Reward Marketplace
      </h1>

      <div className="card p-4 mb-6 flex items-center justify-center gap-2">
        <Coins size={24} className="text-[#C8A96E]" />
        <span className="text-lg font-bold text-[#2C1810]">
          {player.totalCredits}
        </span>
        <span className="text-[#6B5744]">Credits Available</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {shop.map((item) => {
          const canAfford = player.totalCredits >= item.cost
          return (
            <div
              key={item.id}
              className={`card p-5 flex flex-col gap-3 ${item.purchased ? 'opacity-60' : ''}`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-[#2C1810]">{item.name}</h3>
                <span className="text-[11px] uppercase font-bold px-2 py-0.5 rounded-full bg-[#D4C5A9]/40 text-[#6B5744]">
                  {CATEGORY_LABELS[item.category]}
                </span>
              </div>

              <p className="text-sm text-[#6B5744] flex-1">{item.description}</p>

              <div className="flex items-center justify-between mt-auto pt-2">
                <span className="flex items-center gap-1 font-semibold text-[#C8A96E]">
                  <Coins size={16} />
                  {item.cost} Credits
                </span>

                {item.purchased ? (
                  <span className="text-sm font-semibold text-[#27AE60]">
                    Purchased
                  </span>
                ) : (
                  <button
                    onClick={() => handlePurchase(item.id)}
                    disabled={!canAfford}
                    className="btn-primary text-sm px-4 py-2"
                  >
                    {canAfford ? 'Purchase' : 'Not enough credits'}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}
