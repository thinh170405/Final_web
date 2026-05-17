import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../store/auth';
import AuthLayout from '../components/AuthLayout';

export default function Activate() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState('Đang kích hoạt tài khoản...');
  const [ok, setOk] = useState(false);
  const setUser = useAuth((s) => s.setUser);
  const user = useAuth((s) => s.user);

  useEffect(() => {
    const token = params.get('token');
    if (!token) { setStatus('Thiếu token kích hoạt'); return; }
    api.post('/auth/activate', { token })
      .then(({ data }) => {
        setStatus(data.message || 'Kích hoạt thành công');
        setOk(true);
        if (user && data.user) setUser(data.user);
      })
      .catch((e) => setStatus(e.response?.data?.message || 'Kích hoạt thất bại'));
  }, [params]);

  return (
    <AuthLayout title="Kích hoạt tài khoản" footer={<Link to="/" className="text-indigo-600">Vào trang chủ →</Link>}>
      <div className={`text-center p-4 rounded-lg ${ok ? 'bg-green-50 text-green-700' : 'bg-gray-50 dark:bg-gray-700/50'}`}>
        {status}
      </div>
    </AuthLayout>
  );
}
