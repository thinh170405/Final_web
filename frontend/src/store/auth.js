import { create } from 'zustand';
import api from '../lib/api';

export const useAuth = create((set, get) => ({
  user: null,
  loading: true,

  async init() {
    const token = localStorage.getItem('token');
    if (!token) { set({ loading: false }); return; }
    // Optimistic restore from cached user so reload doesn't kick offline users to /login
    const cached = localStorage.getItem('user');
    if (cached) {
      try {
        const u = JSON.parse(cached);
        set({ user: u, loading: false });
        get().applyPreferences(u);
      } catch {}
    }
    try {
      const { data } = await api.get('/auth/me');
      localStorage.setItem('user', JSON.stringify(data.user));
      set({ user: data.user, loading: false });
      get().applyPreferences(data.user);
    } catch (e) {
      // If we had cached user and the failure looks like offline, keep them signed in
      if (cached && !e.response) return;
      // Real 401 → token invalid → log out
      if (e.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        set({ user: null, loading: false });
      } else if (!cached) {
        set({ user: null, loading: false });
      }
    }
  },

  async login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    set({ user: data.user });
    get().applyPreferences(data.user);
  },

  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    set({ user: data.user });
    get().applyPreferences(data.user);
  },

  async logout() {
    try { await api.post('/auth/logout'); } catch {}
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ user: null });
  },

  setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
    set({ user });
    get().applyPreferences(user);
  },

  applyPreferences(user) {
    const p = user?.preferences || {};
    const root = document.documentElement;
    if (p.theme === 'dark') root.classList.add('dark'); else root.classList.remove('dark');
    const sizeMap = { small: '14px', medium: '16px', large: '18px' };
    root.style.setProperty('--note-font-size', sizeMap[p.font_size] || '16px');
    root.style.setProperty('--note-color', p.note_color || '#ffffff');
  },
}));
