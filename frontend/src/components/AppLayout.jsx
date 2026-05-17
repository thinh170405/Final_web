import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { useState } from 'react';
import { toast } from 'sonner';
import api from '../lib/api';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [resending, setResending] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const resendActivation = async () => {
    setResending(true);
    try {
      await api.post('/auth/resend-activation');
      toast.success('Đã gửi lại email kích hoạt');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Lỗi');
    } finally {
      setResending(false);
    }
  };

  const link = ({ isActive }) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium ${
      isActive ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
    }`;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="card rounded-none border-x-0 border-t-0 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex items-center gap-2 sm:gap-4 px-3 sm:px-6 py-3">
          <Link to="/" className="font-bold text-lg text-indigo-600">📝 NoteApp</Link>
          <nav className="hidden sm:flex gap-1 ml-4">
            <NavLink to="/" end className={link}>Ghi chú</NavLink>
            <NavLink to="/shared" className={link}>Được chia sẻ</NavLink>
          </nav>
          <div className="ml-auto relative">
            <button onClick={() => setMenuOpen((v) => !v)} className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
              {user?.avatar ? (
                <img src={`${import.meta.env.VITE_APP_URL}/storage/${user.avatar}`} className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-semibold">
                  {user?.display_name?.[0]?.toUpperCase()}
                </div>
              )}
              <span className="hidden sm:inline text-sm">{user?.display_name}</span>
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 card py-1" onClick={() => setMenuOpen(false)}>
                <Link to="/profile" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">Hồ sơ</Link>
                <Link to="/preferences" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">Cài đặt</Link>
                <NavLink to="/shared" className="block px-4 py-2 sm:hidden hover:bg-gray-100 dark:hover:bg-gray-700">Được chia sẻ</NavLink>
                <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700">Đăng xuất</button>
              </div>
            )}
          </div>
        </div>
        {!user?.activated_at && (
          <div className="bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 px-4 py-2 text-sm text-center">
            ⚠️ Tài khoản chưa được kích hoạt. Vui lòng kiểm tra email để hoàn tất.
            <button onClick={resendActivation} disabled={resending} className="ml-2 underline font-medium">
              {resending ? 'Đang gửi...' : 'Gửi lại email'}
            </button>
          </div>
        )}
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
        <Outlet />
      </main>
    </div>
  );
}
