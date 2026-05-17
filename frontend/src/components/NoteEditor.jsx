import { useEffect, useRef, useState } from 'react';
import api, { APP_URL } from '../lib/api';
import Modal from './Modal';
import ShareDialog from './ShareDialog';
import NotePasswordDialog from './NotePasswordDialog';
import { useAuth } from '../store/auth';
import { connectToNote } from '../lib/realtime';

export default function NoteEditor({ note, labels, onClose, onChange, onLabelsChanged, readOnly = false }) {
  const me = useAuth((s) => s.user);
  const [title, setTitle] = useState(note.title || '');
  const [content, setContent] = useState(note.content || '');
  const [color, setColor] = useState(note.color || '');
  const [images, setImages] = useState(note.images || []);
  const [noteLabels, setNoteLabels] = useState(note.labels || []);
  const [saving, setSaving] = useState('saved'); // saving|saved|error
  const [showShare, setShowShare] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [presence, setPresence] = useState([]);

  const lastRemoteUpdateRef = useRef(0);
  const debTitle = useRef();
  const debContent = useRef();

  // Realtime
  useEffect(() => {
    const disconnect = connectToNote(note.id, (payload) => {
      if (payload?.actor_id === me?.id) return;
      lastRemoteUpdateRef.current = Date.now();
      const n = payload.note;
      if (typeof n.title === 'string') setTitle(n.title);
      if (typeof n.content === 'string') setContent(n.content);
      if (n.color !== undefined) setColor(n.color || '');
      onChange?.(n);
    });
    return () => disconnect?.();
  }, [note.id]);

  const autosave = async (patch) => {
    if (readOnly) return;
    setSaving('saving');
    try {
      const { data } = await api.patch(`/notes/${note.id}`, patch);
      setSaving('saved');
      onChange?.(data.note);
    } catch (e) {
      setSaving('error');
    }
  };

  const onTitleChange = (v) => {
    setTitle(v);
    clearTimeout(debTitle.current);
    debTitle.current = setTimeout(() => autosave({ title: v }), 500);
  };

  const onContentChange = (v) => {
    setContent(v);
    clearTimeout(debContent.current);
    debContent.current = setTimeout(() => autosave({ content: v }), 500);
  };

  const onColorChange = (c) => {
    setColor(c);
    autosave({ color: c });
  };

  const onAddImages = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const fd = new FormData();
    files.forEach((f) => fd.append('images[]', f));
    const { data } = await api.post(`/notes/${note.id}/images`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setImages([...images, ...data.images]);
    onChange?.({ id: note.id, images: [...images, ...data.images] });
    e.target.value = '';
  };

  const removeImage = async (img) => {
    if (!confirm('Xóa hình này?')) return;
    await api.delete(`/note-images/${img.id}`);
    setImages(images.filter((i) => i.id !== img.id));
  };

  const toggleLabel = async (l) => {
    const cur = noteLabels.find((x) => x.id === l.id);
    const next = cur ? noteLabels.filter((x) => x.id !== l.id) : [...noteLabels, l];
    setNoteLabels(next);
    const { data } = await api.post(`/notes/${note.id}/labels`, { label_ids: next.map((x) => x.id) });
    onChange?.(data.note);
  };

  const isOwner = note.user_id === me?.id;

  return (
    <Modal open={true} onClose={onClose} title={isOwner ? 'Ghi chú' : (readOnly ? 'Xem ghi chú (Chỉ xem)' : 'Ghi chú (Cộng tác)')} size="lg">
      <div className="space-y-3" style={{ background: color || 'transparent' }}>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span>{saving === 'saving' ? '💾 Đang lưu...' : saving === 'saved' ? '✓ Đã lưu' : '⚠️ Lỗi lưu'}</span>
          <span className="ml-auto">{presence.length > 0 && `${presence.length} người đang xem`}</span>
        </div>

        <input
          className="input text-lg font-semibold"
          placeholder="Tiêu đề"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          readOnly={readOnly}
        />

        <textarea
          className="input min-h-[200px] resize-y"
          placeholder="Nội dung..."
          value={content}
          onChange={(e) => onContentChange(e.target.value)}
          style={{ fontSize: 'var(--note-font-size, 16px)' }}
          readOnly={readOnly}
        />

        {images.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {images.map((im) => (
              <div key={im.id} className="relative group">
                <img src={im.url || `${APP_URL}/storage/${im.path}`} className="w-full h-24 object-cover rounded" />
                {!readOnly && (
                  <button onClick={() => removeImage(im)} className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-6 h-6 text-xs opacity-0 group-hover:opacity-100">✕</button>
                )}
              </div>
            ))}
          </div>
        )}

        {!readOnly && (
          <div className="flex flex-wrap gap-2 items-center">
            <label className="btn-secondary cursor-pointer">
              📎 Thêm hình
              <input type="file" multiple accept="image/*" hidden onChange={onAddImages} />
            </label>
            {isOwner && (
              <>
                <button className="btn-secondary" onClick={() => setShowShare(true)}>👥 Chia sẻ</button>
                <button className="btn-secondary" onClick={() => setShowPassword(true)}>
                  {note.is_locked ? '🔓 Mật khẩu' : '🔒 Đặt mật khẩu'}
                </button>
              </>
            )}
            <div className="flex gap-1 ml-auto items-center">
              <span className="text-xs text-gray-500 mr-1">Màu:</span>
              {['', '#fef3c7', '#fee2e2', '#dcfce7', '#dbeafe', '#f3e8ff', '#fce7f3'].map((c) => (
                <button key={c || 'none'} onClick={() => onColorChange(c)}
                  className={`w-6 h-6 rounded border-2 ${color === c ? 'border-indigo-600' : 'border-gray-300'}`}
                  style={{ background: c || '#fff' }} title={c || 'Không màu'} />
              ))}
            </div>
          </div>
        )}

        {labels && labels.length > 0 && !readOnly && isOwner && (
          <div>
            <div className="text-sm font-medium mb-1">Nhãn:</div>
            <div className="flex flex-wrap gap-2">
              {labels.map((l) => {
                const on = noteLabels.find((x) => x.id === l.id);
                return (
                  <button key={l.id} onClick={() => toggleLabel(l)}
                    className={`px-2 py-1 rounded-full text-xs ${on ? 'bg-indigo-600 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>
                    #{l.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {showShare && (
        <ShareDialog note={note} onClose={() => setShowShare(false)} onUpdated={(n) => onChange?.(n)} />
      )}
      {showPassword && (
        <NotePasswordDialog note={note} onClose={() => setShowPassword(false)} onUpdated={(n) => { onChange?.(n); }} />
      )}
    </Modal>
  );
}
