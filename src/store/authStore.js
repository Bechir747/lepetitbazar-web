import { create } from 'zustand'

const useAuthStore = create((set) => ({
  user: null,
  role: null,
  permissions: [],
  isLoading: true,

  setUser: (profile) =>
    set({
      user: profile,
      role: profile?.role ?? null,
      permissions: profile?.permissions ?? [],
      isLoading: false,
    }),

  clearUser: () =>
    set({ user: null, role: null, permissions: [], isLoading: false }),

  setLoading: (bool) => set({ isLoading: bool }),
}))

export default useAuthStore
