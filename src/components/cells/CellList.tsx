"use client"

import { Fragment, useEffect } from 'react'
import AddCell from './AddCell'
import CellListItem from './CellListItem'
import { useCellsStore } from '@/store/useCellsStore'
import { useRagStore } from '@/store/useRagStore'
import { buildRagCellContent } from '@/helpers/buildRagCellContent'
import { activateCellsAccount } from '@/helpers/activateCellsAccount'
import CellsConflictBanner from './CellsConflictBanner'
import NaukaCellsSkeleton from '@/components/skeletons/NaukaCellsSkeleton'
import { EssayResourcesContext } from '@/context/EssayResourcesContext'
import type { CellListProps } from '@/types/cellTypes'

export default function CellList({
  isPremium = false,
  initialCells,
  essayResources,
}: CellListProps) {
  const {
    data,
    ownerId,
    order,
    insertCellAfter,
    updateCell,
    hasHydrated,
    initialized,
    initializeFromServer,
  } = useCellsStore()
  const { pendingTopic, consumePendingTopic, setPendingAutoSubmitCellId } = useRagStore()
  const isCurrentAccount = ownerId === essayResources.userId

  useEffect(() => {
    void activateCellsAccount(essayResources.userId)
  }, [essayResources.userId])

  useEffect(() => {
    if (isCurrentAccount && hasHydrated && !initialized) initializeFromServer(initialCells)
  }, [isCurrentAccount, hasHydrated, initialized, initialCells, initializeFromServer])

  useEffect(() => {
    if (isCurrentAccount && initialized && pendingTopic) {
      const topic = consumePendingTopic()
      if (!topic) return
      insertCellAfter(null, 'rag')

      const newCellId = useCellsStore.getState().order[0]

      if (newCellId) {
        updateCell(newCellId, buildRagCellContent(topic))
        setPendingAutoSubmitCellId(newCellId)
      }
    }
  }, [
    initialized,
    isCurrentAccount,
    pendingTopic,
    insertCellAfter,
    updateCell,
    consumePendingTopic,
    setPendingAutoSubmitCellId,
  ])

  if (!isCurrentAccount || !initialized) return <NaukaCellsSkeleton />

  return (
    <EssayResourcesContext.Provider value={essayResources}>
      <div className="w-full">
        <CellsConflictBanner />
        <AddCell prevCellId={null} isPremium={isPremium} />
        {order.map((cell) => (
          <Fragment key={cell}>
            <CellListItem cell={data[cell]!} isPremium={isPremium} />
            <AddCell prevCellId={cell} isPremium={isPremium} />
          </Fragment>
        ))}
      </div>
    </EssayResourcesContext.Provider>
  )
}
