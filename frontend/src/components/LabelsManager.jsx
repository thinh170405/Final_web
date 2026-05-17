import { useState } from 'react';
import { toast } from 'sonner';
import api from '../lib/api';
import Modal from './Modal';

export default function LabelsManager({ open, onClose, labels, setLabels }) {
  const [name, setName] = useState('');
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');

  const add = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const { data } = await api.post('/labels', { name: name.trim() });
      setLabels([...labels, data.label].sort((a, b) => a.name.localeCompare(b.name)));
      setName('');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Lỗi');
    }
  };

  const saveEdit = async (id) => {
    if (!editName.trim()) return;
    const { data } = await api.patch(`/labels/${id}`, { name: editName.trim() });
    setLabels(labels.map((l) => (l.id === id ? data.label : l)));
    setEditId(null);
  };

  const remove = async (id) => {
    if (!confirm('Xóa nhãn này? Các ghi chú gắn nhãn sẽ không bị xóa.')) return;
    await api.delete(`/labels/${id}`);
    setLabels(labels.filter((l) => l.id !== id));
  };

  return (
    <Modal open={open} onClose={onClose} title="Quản lý nhãn">
      <form onSubmit={add} className="flex gap-2 mb-4">
        <input className="input" placeholder="Tên nhãn mới..." value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn-primary">Thêm</button>
      </form>
      {labels.length === 0 && <div className="text-gray-500 text-sm">Chưa có nhãn nào.</div>}
      <div className="space-y-2">
        {labels.map((l) => (
          <div key={l.id} className="flex items-center gap-2 p-2 rounded border border-gray-200 dark:border-gray-700">
            {editId === l.id ? (
              <>
                <input className="input flex-1" value={editName} onChange={(e) => setEditName(e.target.value)} />
                <button className="btn-primary" onClick={() => saveEdit(l.id)}>Lưu</button>
                <button className="btn-secondary" onClick={() => setEditId(null)}>Hủy</button>
              </>
            ) : (
              <>
                <span className="flex-1">#{l.name}</span>
                <button className="btn-secondary" onClick={() => { setEditId(l.id); setEditName(l.name); }}>Đổi tên</button>
                <button className="btn-danger" onClick={() => remove(l.id)}>Xóa</button>
              </>
            )}
          </div>
        ))}
      </div>
    </Modal>
  );
}
