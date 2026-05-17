import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import api from '../lib/api';
import Modal from './Modal';

export default function ShareDialog({ note, onClose, onUpdated }) {
  const [shares, setShares] = useState([]);
  const [emails, setEmails] = useState('');
  const [permission, setPermission] = useState('view');
  const [results, setResults] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data } = await api.get(`/notes/${note.id}/shares`);
    setShares(data.shares);
  };
  useEffect(() => { load(); }, [note.id]);

  const submit = async (e) => {
    e.preventDefault();
    const list = emails.split(/[,;\s]+/).map((s) => s.trim()).filter(Boolean);
    if (!list.length) return;
    setBusy(true);
    try {
      const { data } = await api.post(`/notes/${note.id}/shares`, { emails: list, permission });
      setResults(data.results);
      setEmails('');
      load();
      onUpdated?.({ ...note });
    } catch (e) { toast.error(e.response?.data?.message || 'Lỗi'); }
    finally { setBusy(false); }
  };

  const update = async (share, perm) => {
    const { data } = await api.patch(`/notes/${note.id}/shares/${share.id}`, { permission: perm });
    setShares(shares.map((s) => (s.id === share.id ? { ...s, ...data.share } : s)));
  };

  const remove = async (share) => {
    if (!confirm(`Thu hồi chia sẻ với ${share.user.email}?`)) return;
    await api.delete(`/notes/${note.id}/shares/${share.id}`);
    setShares(shares.filter((s) => s.id !== share.id));
  };

  return (
    <Modal open onClose={onClose} title="Chia sẻ ghi chú">
      <form onSubmit={submit} className="space-y-2 mb-4">
        <textarea className="input" rows={2} placeholder="Email người nhận (cách nhau bởi dấu phẩy, khoảng trắng hoặc xuống dòng)" value={emails} onChange={(e) => setEmails(e.target.value)} />
        <div className="flex gap-2 items-center">
          <select className="input flex-1" value={permission} onChange={(e) => setPermission(e.target.value)}>
            <option value="view">Chỉ xem</option>
            <option value="edit">Được chỉnh sửa</option>
          </select>
          <button className="btn-primary" disabled={busy}>Chia sẻ</button>
        </div>
      </form>

      {results && (
        <div className="mb-4 text-sm space-y-1">
          {results.map((r, i) => (
            <div key={i} className={r.status === 'shared' ? 'text-green-600' : r.status === 'not_found' ? 'text-red-600' : 'text-gray-500'}>
              • {r.email} — {r.status === 'shared' ? 'Đã chia sẻ' : r.status === 'not_found' ? 'Không tìm thấy người dùng' : (r.reason || 'Bỏ qua')}
            </div>
          ))}
        </div>
      )}

      <div className="font-medium mb-2">Đã chia sẻ với ({shares.length})</div>
      {shares.length === 0 && <div className="text-gray-500 text-sm">Chưa chia sẻ với ai.</div>}
      <div className="space-y-2">
        {shares.map((s) => (
          <div key={s.id} className="flex items-center gap-2 p-2 border border-gray-200 dark:border-gray-700 rounded">
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{s.user.display_name}</div>
              <div className="text-xs text-gray-500 truncate">{s.user.email}</div>
            </div>
            <select value={s.permission} onChange={(e) => update(s, e.target.value)} className="input !w-auto !py-1 text-sm">
              <option value="view">Chỉ xem</option>
              <option value="edit">Chỉnh sửa</option>
            </select>
            <button onClick={() => remove(s)} className="text-red-600 px-2">Thu hồi</button>
          </div>
        ))}
      </div>
    </Modal>
  );
}
