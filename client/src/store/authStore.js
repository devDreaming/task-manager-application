import { create } from 'zustand';
import { api } from '../api/axios';

const useAuthStore = create((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,

  setAuth: (user, accessToken) => {
    api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
    set({ user, accessToken, isAuthenticated: true });
  },

  clearAuth: () => {
    delete api.defaults.headers.common['Authorization'];
    set({ user: null, accessToken: null, isAuthenticated: false });
  },
}));

export default useAuthStore;
