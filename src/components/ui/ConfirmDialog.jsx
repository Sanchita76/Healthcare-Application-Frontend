import Modal from './Modal'
import { AlertTriangle } from 'lucide-react'

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, loading }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="" maxWidth="420px">
      <div style={{ textAlign: 'center', padding: '0.5rem 0 1rem' }}>
        <div style={{
          width: 56, height: 56, borderRadius: '50%',
          background: 'var(--red-soft)', border: '1px solid rgba(255,77,109,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1.25rem',
        }}>
          <AlertTriangle size={26} color="var(--red)" />
        </div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: 'var(--white)', marginBottom: '0.6rem' }}>
          {title || 'Are you sure?'}
        </h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--slate-light)', lineHeight: 1.6 }}>
          {message || 'This action cannot be undone.'}
        </p>
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
        <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose} disabled={loading}>
          Cancel
        </button>
        <button className="btn btn-danger" style={{ flex: 1 }} onClick={onConfirm} disabled={loading}>
          {loading ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </Modal>
  )
}