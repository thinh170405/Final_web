import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import api from '../lib/api';
import NoteEditor from '../components/NoteEditor';

export default function SharedNotes() {
  const [shares, setShares] = useState([]);
  const [editing, setEditing] = useState(null);
  const [editingShare, setEditingShare] = useState(null);

  const load = async () => {
    const { data } = await api.get('/shared-with-me');
    setShares(data.shares);
  };
  useEffect(() => {
    load();
    api.post('/shared-with-me/seen').catch(() => {});
  }, []);

  const open = async (share) => {
    try {
      const { data } = await api.get(`/notes/${share.note.id}`);
      setEditing(data.note);
      setEditingShare(share);
    } catch (e) { toast.error(e.response?.data?.message || 'Lỗi'); }
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Ghi chú được chia sẻ với tôi</h2>
      {shares.length === 0 && <div className="text-gray-500">Chưa có ghi chú nào được chia sẻ.</div>}
      <div className="space-y-3">
        {shares.map((s) => (
          <div key={s.id} className="card p-4 cursor-pointer hover:shadow-md" onClick={() => open(s)}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="font-semibold">{s.note.title || 'Không tiêu đề'}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">{s.note.content}</div>
                <div className="text-xs text-gray-500 mt-2">
                  Chia sẻ bởi <b>{s.note.user.display_name}</b> ({s.note.user.email}) — {new Date(s.created_at).toLocaleString()}
                </div>
              </div>
              <span className={`px-2 py-1 text-xs rounded ${s.permission === 'edit' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                {s.permission === 'edit' ? '✏️ Chỉnh sửa' : '👁 Chỉ xem'}
              </span>
            </div>
          </div>
        ))}
      </div>
      {editing && (
        <NoteEditor
          note={editing}
          labels={[]}
          readOnly={editingShare?.permission !== 'edit'}
          onClose={() => { setEditing(null); setEditingShare(null); load(); }}
          onChange={() => {}}
        />
      )}
    </div>
  );
}
