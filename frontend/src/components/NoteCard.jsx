import { APP_URL } from '../lib/api';

export default function NoteCard({ note, onOpen, onPin, onDelete, layout }) {
  const bg = note.color || 'var(--note-color, #ffffff)';
  const icons = (
    <span className="flex gap-1 text-sm">
      {note.is_pinned && <span title="Đã ghim">📌</span>}
      {note.is_locked && <span title="Có mật khẩu">🔒</span>}
      {(note.shares?.length > 0 || note.shared_by) && <span title="Đã chia sẻ">👥</span>}
    </span>
  );

  const preview = note.is_locked
    ? <em className="text-gray-500">Nội dung đã bị khóa bằng mật khẩu</em>
    : (note.content || '').slice(0, 200);

  if (layout === 'list') {
    return (
      <div className="card p-3 flex items-start gap-3 cursor-pointer hover:shadow-md transition" style={{ background: bg }}>
        <div className="flex-1 min-w-0" onClick={onOpen}>
          <div className="flex items-center gap-2">
            <div className="font-semibold truncate">{note.title || 'Không tiêu đề'}</div>
            {icons}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-300 truncate">{preview}</div>
          {note.labels?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {note.labels.map((l) => <span key={l.id} className="label-chip">#{l.name}</span>)}
            </div>
          )}
        </div>
        <div className="flex gap-1">
          <button onClick={onPin} className="px-2 py-1 text-sm hover:bg-black/5 rounded" title="Ghim">📌</button>
          <button onClick={onDelete} className="px-2 py-1 text-sm hover:bg-red-100 text-red-600 rounded" title="Xóa">🗑️</button>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-4 cursor-pointer hover:shadow-md transition relative flex flex-col" style={{ background: bg }}>
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="font-semibold flex-1 truncate" onClick={onOpen}>{note.title || 'Không tiêu đề'}</div>
        {icons}
      </div>
      <div onClick={onOpen} className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap overflow-hidden flex-1" style={{ display: '-webkit-box', WebkitLineClamp: 6, WebkitBoxOrient: 'vertical', fontSize: 'var(--note-font-size,16px)' }}>
        {preview}
      </div>
      {note.images?.length > 0 && !note.is_locked && (
        <div className="grid grid-cols-3 gap-1 mt-2">
          {note.images.slice(0, 3).map((im) => (
            <img key={im.id} src={im.url || `${APP_URL}/storage/${im.path}`} className="h-16 w-full object-cover rounded" />
          ))}
        </div>
      )}
      {note.labels?.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {note.labels.map((l) => <span key={l.id} className="label-chip">#{l.name}</span>)}
        </div>
      )}
      <div className="flex justify-end gap-1 mt-2 opacity-70">
        <button onClick={onPin} className="px-2 py-1 text-xs hover:bg-black/5 rounded" title="Ghim">📌</button>
        <button onClick={onDelete} className="px-2 py-1 text-xs hover:bg-red-100 text-red-600 rounded" title="Xóa">🗑️</button>
      </div>
    </div>
  );
}
