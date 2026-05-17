import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import AuthLayout from '../components/AuthLayout';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setMsg(data.message);
    } catch (e) {
      setMsg(e.response?.data?.message || 'Có lỗi xảy ra');
    } finally { setLoading(false); }
  };

  return (
    <AuthLayout title="Quên mật khẩu" footer={<Link to="/login" className="text-indigo-600">← Quay lại đăng nhập</Link>}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-gray-600 dark:text-gray-400">Nhập email để nhận liên kết hoặc mã OTP đặt lại mật khẩu.</p>
        {msg && <div className="text-sm text-green-700 bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">{msg}</div>}
        <input type="email" required className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Đang gửi...' : 'Gửi'}</button>
        <div className="text-center text-sm">
          <Link to="/reset-password" className="text-indigo-600">Đã có OTP? Nhập tại đây</Link>
        </div>
      </form>
    </AuthLayout>
  );
}
