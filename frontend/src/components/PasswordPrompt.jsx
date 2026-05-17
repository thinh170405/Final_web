import { useState, useEffect } from 'react';
import Modal from './Modal';
import PasswordInput from './PasswordInput';

export default function PasswordPrompt({ open, onClose, onSubmit, title = 'Nhập mật khẩu' }) {
  const [pwd, setPwd] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (!open) { setPwd(''); setErr(''); } }, [open]);

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      await onSubmit(pwd);
      onClose();
    } catch (e) {
      setErr(e.message || 'Sai mật khẩu');
    } finally { setBusy(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <form onSubmit={submit} className="space-y-3">
        {err && <div className="text-red-600 text-sm">{err}</div>}
        <PasswordInput placeholder="Mật khẩu" value={pwd} onChange={(e) => setPwd(e.target.value)} autoFocus />
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Hủy</button>
          <button className="btn-primary" disabled={busy || !pwd}>Xác nhận</button>
        </div>
      </form>
    </Modal>
  );
}
