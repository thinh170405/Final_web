import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const tokenFromUrl = params.get('token') || '';
  const emailFromUrl = params.get('email') || '';
  const hasToken = !!tokenFromUrl;

  const [form, setForm] = useState({
    email: emailFromUrl,
    token: tokenFromUrl,
    otp: '',
    password: '',
    password_confirmation: '',
  });
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setMsg(''); setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', form);
      setMsg(data.message);
      setTimeout(() => navigate('/login'), 1500);
    } catch (e) {
      setErr(e.response?.data?.message || 'Có lỗi xảy ra');
    } finally { setLoading(false); }
  };

  return (
    <AuthLayout title="Đặt lại mật khẩu" footer={<Link to="/login" className="text-indigo-600">← Quay lại đăng nhập</Link>}>
      <form onSubmit={submit} className="space-y-3">
        {err && <div className="text-red-600 text-sm">{err}</div>}
        {msg && <div className="text-sm text-green-700 bg-green-50 p-3 rounded-lg">{msg}</div>}

        {hasToken ? (
          <div className="text-sm text-green-700 bg-green-50 dark:bg-green-900/20 dark:text-green-300 p-3 rounded-lg">
            ✓ Đã xác thực qua liên kết email. Nhập mật khẩu mới bên dưới.
          </div>
        ) : (
          <>
            <input type="email" required className="input" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input type="text" required className="input" placeholder="Mã OTP (6 số) từ email" value={form.otp} onChange={(e) => setForm({ ...form, otp: e.target.value })} maxLength={6} />
          </>
        )}

        <PasswordInput required minLength={6} placeholder="Mật khẩu mới" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <PasswordInput required minLength={6} placeholder="Xác nhận mật khẩu mới" value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} />
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}</button>
      </form>
    </AuthLayout>
  );
}
