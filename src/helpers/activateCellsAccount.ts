import { useCellsStore } from '@/store/useCellsStore'

export async function activateCellsAccount(userId: string) {
  if (useCellsStore.getState().ownerId === userId) return
  const { persist } = useCellsStore
  const storage = persist?.getOptions().storage
  persist?.setOptions({ storage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } })
  useCellsStore.setState({ ...useCellsStore.getInitialState(), ownerId: userId }, true)
  if (storage) {
    persist.setOptions({ name: `cells-storage:${userId}`, storage })
    await persist.rehydrate()
  }
  if (useCellsStore.getState().ownerId === userId) useCellsStore.getState().setHasHydrated(true)
}
