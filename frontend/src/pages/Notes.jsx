import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import api from '../lib/api';
import { cacheNotes, getCachedNotes } from '../lib/offline';
import NoteCard from '../components/NoteCard';
import NoteEditor from '../components/NoteEditor';
import LabelsManager from '../components/LabelsManager';
import ConfirmDialog from '../components/ConfirmDialog';
import PasswordPrompt from '../components/PasswordPrompt';

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [labels, setLabels] = useState([]);
  const [view, setView] = useState(localStorage.getItem('noteView') || 'grid');
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [selectedLabels, setSelectedLabels] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showLabels, setShowLabels] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [unlockTarget, setUnlockTarget] = useState(null);
  const [offline, setOffline] = useState(!navigator.onLine);

  const debounceRef = useRef();

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedQ(q), 300);
    return () => clearTimeout(debounceRef.current);
  }, [q]);

  const loadNotes = async () => {
    try {
      const params = {};
      if (debouncedQ) params.q = debouncedQ;
      if (selectedLabels.length) params.labels = selectedLabels.join(',');
      const { data } = await api.get('/notes', { params });
      setNotes(data.notes);
      cacheNotes(data.notes);
      setOffline(false);
    } catch (e) {
      const cached = await getCachedNotes();
      setNotes(cached);
      setOffline(true);
    }
  };

  const loadLabels = async () => {
    try {
      const { data } = await api.get('/labels');
      setLabels(data.labels);
    } catch {}
  };

  useEffect(() => { loadLabels(); }, []);
  useEffect(() => { loadNotes(); /* eslint-disable-next-line */ }, [debouncedQ, selectedLabels]);

  useEffect(() => {
    const on = () => { setOffline(false); toast.success('Đã online — đang đồng bộ...'); loadNotes(); };
    const off = () => { setOffline(true); toast.warning('Mất mạng — chế độ ngoại tuyến'); };
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
    // eslint-disable-next-line
  }, []);

  const toggleView = () => {
    const v = view === 'grid' ? 'list' : 'grid';
    setView(v); localStorage.setItem('noteView', v);
  };

  const createNote = async () => {
    const { data } = await api.post('/notes', { title: '', content: '' });
    setNotes([data.note, ...notes]);
    setEditing({ ...data.note, __isNew: true });
  };

  const closeEditor = async () => {
    const current = editing;
    setEditing(null);
    // Auto-discard freshly created notes that remained empty
    if (current?.__isNew) {
      const latest = notes.find((n) => n.id === current.id) || current;
      const empty = !(latest.title || '').trim()
        && !(latest.content || '').trim()
        && !(latest.images?.length)
        && !(latest.labels?.length);
      if (empty) {
        try { await api.delete(`/notes/${current.id}`); } catch {}
        setNotes((p) => p.filter((n) => n.id !== current.id));
        return;
      }
    }
    loadNotes();
  };

  const openNote = async (note) => {
    if (note.is_locked) { setUnlockTarget(note); return; }
    try {
      const { data } = await api.get(`/notes/${note.id}`);
      setEditing(data.note);
    } catch (e) { toast.error('Không thể mở: ' + (e.response?.data?.message || e.message)); }
  };

  const unlockAndOpen = async (password) => {
    try {
      await api.post(`/notes/${unlockTarget.id}/verify-password`, { password });
      const { data } = await api.get(`/notes/${unlockTarget.id}`);
      setEditing(data.note);
      setUnlockTarget(null);
    } catch (e) {
      throw new Error(e.response?.data?.message || 'Sai mật khẩu');
    }
  };

  const onNoteChanged = (n) => {
    setNotes((prev) => prev.map((x) => (x.id === n.id ? { ...x, ...n } : x)));
  };

  const togglePin = async (note) => {
    const { data } = await api.post(`/notes/${note.id}/pin`);
    onNoteChanged(data.note);
  };

  const deleteNote = async (note, pwd) => {
    const body = pwd ? { note_password: pwd } : {};
    await api.delete(`/notes/${note.id}`, { data: body });
    setNotes((p) => p.filter((n) => n.id !== note.id));
  };

  const filteredNotes = useMemo(() => {
    if (!offline) return notes;
    const lower = debouncedQ.toLowerCase();
    return notes.filter((n) => {
      const hit = !lower || (n.title || '').toLowerCase().includes(lower) || (n.content || '').toLowerCase().includes(lower);
      const labelOk = !selectedLabels.length || (n.labels || []).some((l) => selectedLabels.includes(l.id));
      return hit && labelOk;
    });
  }, [notes, debouncedQ, selectedLabels, offline]);

  const sortedNotes = useMemo(() => {
    return [...filteredNotes].sort((a, b) => {
      if (a.is_pinned !== b.is_pinned) return b.is_pinned - a.is_pinned;
      const ta = new Date(a.pinned_at || a.updated_at || a.created_at).getTime();
      const tb = new Date(b.pinned_at || b.updated_at || b.created_at).getTime();
      return tb - ta;
    });
  }, [filteredNotes]);

  return (
    <div>
      {offline && (
        <div className="mb-3 px-3 py-2 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-900 dark:text-amber-200 text-sm">
          📴 Đang ngoại tuyến — hiển thị ghi chú đã lưu trong thiết bị.
        </div>
      )}
      <div className="flex flex-wrap gap-2 mb-4 items-center">
        <input
          className="input flex-1 min-w-[200px]"
          placeholder="🔍 Tìm kiếm ghi chú (theo tiêu đề hoặc nội dung)..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button className="btn-secondary" onClick={toggleView} title="Đổi chế độ xem">
          {view === 'grid' ? '☰ Danh sách' : '▦ Lưới'}
        </button>
        <button className="btn-secondary" onClick={() => setShowLabels(true)}>🏷️ Nhãn</button>
        <button className="btn-primary" onClick={createNote} disabled={offline}>+ Ghi chú</button>
      </div>

      {labels.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {labels.map((l) => {
            const active = selectedLabels.includes(l.id);
            return (
              <button key={l.id} onClick={() =>
                setSelectedLabels((p) => p.includes(l.id) ? p.filter((x) => x !== l.id) : [...p, l.id])
              }
                className={`px-3 py-1 rounded-full text-sm border ${active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600'}`}>
                #{l.name}
              </button>
            );
          })}
          {selectedLabels.length > 0 && (
            <button className="text-sm text-gray-500" onClick={() => setSelectedLabels([])}>Bỏ lọc</button>
          )}
        </div>
      )}

      {sortedNotes.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          {debouncedQ || selectedLabels.length ? 'Không tìm thấy ghi chú' : 'Chưa có ghi chú nào. Bấm "+ Ghi chú" để tạo.'}
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {sortedNotes.map((n) => (
            <NoteCard key={n.id} note={n} onOpen={() => openNote(n)} onPin={() => togglePin(n)} onDelete={() => setDeleting(n)} layout="grid" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {sortedNotes.map((n) => (
            <NoteCard key={n.id} note={n} onOpen={() => openNote(n)} onPin={() => togglePin(n)} onDelete={() => setDeleting(n)} layout="list" />
          ))}
        </div>
      )}

      {editing && (
        <NoteEditor
          note={editing}
          labels={labels}
          onClose={closeEditor}
          onChange={onNoteChanged}
          onLabelsChanged={loadLabels}
        />
      )}

      <LabelsManager open={showLabels} onClose={() => { setShowLabels(false); loadLabels(); loadNotes(); }} labels={labels} setLabels={setLabels} />

      <ConfirmDialog
        open={!!deleting && !deleting?.is_locked}
        title="Xóa ghi chú"
        message={`Bạn có chắc chắn muốn xóa ghi chú "${deleting?.title || 'Không tiêu đề'}"? Hành động này không thể hoàn tác.`}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleteNote(deleting)}
      />

      <PasswordPrompt
        open={!!deleting?.is_locked}
        title="Nhập mật khẩu để xóa"
        onClose={() => setDeleting(null)}
        onSubmit={(pwd) => deleteNote(deleting, pwd)}
      />

      <PasswordPrompt
        open={!!unlockTarget}
        title={`Mở khóa "${unlockTarget?.title || 'Ghi chú'}"`}
        onClose={() => setUnlockTarget(null)}
        onSubmit={unlockAndOpen}
      />
    </div>
  );
}
