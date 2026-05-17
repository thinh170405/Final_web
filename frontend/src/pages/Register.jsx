import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';

export default function Register() {
  const [form, setForm] = useState({ email: '', display_name: '', password: '', password_confirmation: '' });
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const register = useAuth((s) => s.register);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (e) {
      const errors = e.response?.data?.errors;
      const first = errors ? Object.values(errors)[0]?.[0] : null;
      setErr(first || e.response?.data?.message || 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Đăng ký" footer={<>Đã có tài khoản? <Link to="/login" className="text-indigo-600 font-medium">Đăng nhập</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        {err && <div className="text-red-600 text-sm">{err}</div>}
        <div>
          <label className="text-sm font-medium">Email</label>
          <input type="email" required className="input mt-1" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label className="text-sm font-medium">Tên hiển thị</label>
          <input type="text" required className="input mt-1" value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} />
        </div>
        <div>
          <label className="text-sm font-medium">Mật khẩu</label>
          <div className="mt-1">
            <PasswordInput required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">Xác nhận mật khẩu</label>
          <div className="mt-1">
            <PasswordInput required minLength={6} value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} />
          </div>
        </div>
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Đang xử lý...' : 'Đăng ký'}</button>
      </form>
    </AuthLayout>
  );
}
