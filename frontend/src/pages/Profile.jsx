import { useState } from 'react';
import api from '../lib/api';
import { useAuth } from '../store/auth';
import PasswordInput from '../components/PasswordInput';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.display_name || '');
  const [avatar, setAvatar] = useState(null);
  const [pwd, setPwd] = useState({ current_password: '', password: '', password_confirmation: '' });
  const [msg, setMsg] = useState('');

  const save = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('display_name', name);
    if (avatar) fd.append('avatar', avatar);
    const { data } = await api.post('/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setUser(data.user);
    setEditing(false); setAvatar(null);
  };

  const changePwd = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const { data } = await api.post('/profile/change-password', pwd);
      setMsg(data.message);
      setPwd({ current_password: '', password: '', password_confirmation: '' });
    } catch (e) {
      setMsg(e.response?.data?.message || 'Lỗi');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="card p-6">
        <h2 className="text-xl font-bold mb-4">Hồ sơ</h2>
        <div className="flex items-start gap-6">
          <div>
            {user?.avatar ? (
              <img src={`${import.meta.env.VITE_APP_URL}/storage/${user.avatar}`} className="w-24 h-24 rounded-full object-cover" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-indigo-600 text-white flex items-center justify-center text-3xl font-semibold">
                {user?.display_name?.[0]?.toUpperCase()}
              </div>
            )}
          </div>
          <div className="flex-1">
            {!editing ? (
              <>
                <div className="text-lg font-semibold">{user?.display_name}</div>
                <div className="text-gray-600 dark:text-gray-400">{user?.email}</div>
                <div className="mt-2 text-sm">
                  Trạng thái: {user?.activated_at ? <span className="text-green-600">Đã kích hoạt</span> : <span className="text-amber-600">Chưa kích hoạt</span>}
                </div>
                <button className="btn-secondary mt-4" onClick={() => setEditing(true)}>Chỉnh sửa</button>
              </>
            ) : (
              <form onSubmit={save} className="space-y-3">
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
                <input type="file" accept="image/*" onChange={(e) => setAvatar(e.target.files[0])} />
                <div className="flex gap-2">
                  <button className="btn-primary">Lưu</button>
                  <button type="button" className="btn-secondary" onClick={() => setEditing(false)}>Hủy</button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-xl font-bold mb-4">Đổi mật khẩu</h2>
        <form onSubmit={changePwd} className="space-y-3">
          {msg && <div className="text-sm p-2 rounded bg-gray-100 dark:bg-gray-700">{msg}</div>}
          <PasswordInput placeholder="Mật khẩu hiện tại" value={pwd.current_password} onChange={(e) => setPwd({ ...pwd, current_password: e.target.value })} required />
          <PasswordInput placeholder="Mật khẩu mới (≥6)" value={pwd.password} onChange={(e) => setPwd({ ...pwd, password: e.target.value })} required minLength={6} />
          <PasswordInput placeholder="Xác nhận mật khẩu mới" value={pwd.password_confirmation} onChange={(e) => setPwd({ ...pwd, password_confirmation: e.target.value })} required minLength={6} />
          <button className="btn-primary">Đổi mật khẩu</button>
        </form>
      </div>
    </div>
  );
}
