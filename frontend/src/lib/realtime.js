// Realtime via Laravel Reverb / Pusher-compatible. If not configured, falls back to no-op.
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

let echo = null;

function getEcho() {
  if (echo) return echo;
  const key = import.meta.env.VITE_REVERB_KEY;
  if (!key) return null;
  window.Pusher = Pusher;
  echo = new Echo({
    broadcaster: 'reverb',
    key,
    wsHost: import.meta.env.VITE_REVERB_HOST || window.location.hostname,
    wsPort: Number(import.meta.env.VITE_REVERB_PORT || 8080),
    wssPort: Number(import.meta.env.VITE_REVERB_PORT || 8080),
    forceTLS: (import.meta.env.VITE_REVERB_SCHEME || 'http') === 'https',
    enabledTransports: ['ws', 'wss'],
    authEndpoint: (import.meta.env.VITE_API_URL || '/api').replace(/\/api$/, '') + '/api/broadcasting/auth',
    auth: { headers: { Authorization: 'Bearer ' + (localStorage.getItem('token') || '') } },
  });
  return echo;
}

export function connectToNote(noteId, onEvent) {
  const e = getEcho();
  if (!e) return () => {};
  const ch = e.private(`note.${noteId}`);
  ch.listen('.NoteUpdated', (payload) => onEvent?.(payload));
  return () => {
    try { e.leave(`note.${noteId}`); } catch {}
  };
}
