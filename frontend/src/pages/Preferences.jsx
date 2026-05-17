import api from '../lib/api';
import { useAuth } from '../store/auth';

export default function Preferences() {
  const { user, setUser } = useAuth();
  const prefs = user?.preferences || {};

  const update = async (patch) => {
    const { data } = await api.post('/profile/preferences', patch);
    setUser(data.user);
  };

  return (
    <div className="max-w-2xl mx-auto card p-6 space-y-6">
      <h2 className="text-xl font-bold">Cài đặt tùy chọn</h2>

      <div>
        <label className="block text-sm font-medium mb-2">Giao diện</label>
        <div className="flex gap-2">
          {['light', 'dark'].map((t) => (
            <button key={t} onClick={() => update({ theme: t })}
              className={`btn ${prefs.theme === t ? 'bg-indigo-600 text-white' : 'btn-secondary'}`}>
              {t === 'light' ? '☀️ Sáng' : '🌙 Tối'}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Kích thước chữ ghi chú</label>
        <div className="flex gap-2">
          {[['small', 'Nhỏ'], ['medium', 'Vừa'], ['large', 'Lớn']].map(([v, l]) => (
            <button key={v} onClick={() => update({ font_size: v })}
              className={`btn ${prefs.font_size === v ? 'bg-indigo-600 text-white' : 'btn-secondary'}`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Màu nền ghi chú mặc định</label>
        <div className="flex gap-2 flex-wrap">
          {['#ffffff', '#fef3c7', '#fee2e2', '#dcfce7', '#dbeafe', '#f3e8ff', '#fce7f3'].map((c) => (
            <button key={c} onClick={() => update({ note_color: c })}
              className={`w-10 h-10 rounded-lg border-2 ${prefs.note_color === c ? 'border-indigo-600' : 'border-gray-300'}`}
              style={{ background: c }} />
          ))}
        </div>
      </div>
    </div>
  );
}
