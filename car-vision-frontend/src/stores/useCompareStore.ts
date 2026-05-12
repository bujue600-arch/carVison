import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface CompareState {
  carIds: number[]
  addCar: (id: number) => void
  removeCar: (id: number) => void
  setCars: (ids: number[]) => void
  clear: () => void
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set) => ({
      carIds: [],
      addCar: (id) =>
        set((state) => {
          if (state.carIds.includes(id) || state.carIds.length >= 4) return state
          return { carIds: [...state.carIds, id] }
        }),
      removeCar: (id) =>
        set((state) => ({ carIds: state.carIds.filter((i) => i !== id) })),
      setCars: (ids) => set({ carIds: ids.slice(0, 4) }),
      clear: () => set({ carIds: [] }),
    }),
    { name: 'car-vision-compare' }
  )
)
