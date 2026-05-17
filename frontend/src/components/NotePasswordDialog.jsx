import { useState } from 'react';
import api from '../lib/api';
import Modal from './Modal';
import PasswordInput from './PasswordInput';

export default function NotePasswordDialog({ note, onClose, onUpdated }) {
  const locked = note.is_locked;
  const [mode, setMode] = useState(locked ? 'change' : 'enable');
  const [form, setForm] = useState({ current_password: '', password: '', password_confirmation: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMsg(''); setBusy(true);
    try {
      if (mode === 'enable') {
        await api.post(`/notes/${note.id}/password`, { password: form.password, password_confirmation: form.password_confirmation });
        onUpdated?.({ ...note, is_locked: true });
        onClose();
      } else if (mode === 'change') {
        await api.patch(`/notes/${note.id}/password`, form);
        onUpdated?.({ ...note, is_locked: true });
        onClose();
      } else if (mode === 'disable') {
        await api.delete(`/notes/${note.id}/password`, { data: { current_password: form.current_password } });
        onUpdated?.({ ...note, is_locked: false });
        onClose();
      }
    } catch (e) {
      setMsg(e.response?.data?.message || 'Lỗi');
    } finally { setBusy(false); }
  };

  return (
    <Modal open onClose={onClose} title="Mật khẩu ghi chú">
      {locked && (
        <div className="flex gap-2 mb-4">
          <button onClick={() => setMode('change')} className={`btn ${mode === 'change' ? 'bg-indigo-600 text-white' : 'btn-secondary'}`}>Đổi mật khẩu</button>
          <button onClick={() => setMode('disable')} className={`btn ${mode === 'disable' ? 'bg-indigo-600 text-white' : 'btn-secondary'}`}>Tắt bảo vệ</button>
        </div>
      )}

      <form onSubmit={submit} className="space-y-3">
        {msg && <div className="text-red-600 text-sm">{msg}</div>}
        {(mode === 'change' || mode === 'disable') && (
          <PasswordInput placeholder="Mật khẩu hiện tại" value={form.current_password} onChange={(e) => setForm({ ...form, current_password: e.target.value })} required />
        )}
        {(mode === 'enable' || mode === 'change') && (
          <>
            <PasswordInput placeholder="Mật khẩu mới (≥4)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={4} />
            <PasswordInput placeholder="Xác nhận mật khẩu mới" value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} required minLength={4} />
          </>
        )}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Hủy</button>
          <button className="btn-primary" disabled={busy}>
            {mode === 'enable' ? 'Bật mật khẩu' : mode === 'change' ? 'Đổi mật khẩu' : 'Tắt bảo vệ'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
