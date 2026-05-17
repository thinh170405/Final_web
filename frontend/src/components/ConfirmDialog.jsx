import Modal from './Modal';

export default function ConfirmDialog({ open, onClose, onConfirm, title = 'Xác nhận', message, confirmText = 'Xóa', confirmClass = 'btn-danger' }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-gray-700 dark:text-gray-300">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button className="btn-secondary" onClick={onClose}>Hủy</button>
        <button className={confirmClass} onClick={() => { onConfirm(); onClose(); }}>{confirmText}</button>
      </div>
    </Modal>
  );
}
