import { useState, useEffect, useCallback } from 'react'
import { doctorAPI } from '../services/api'
import './DoctorsPage.css'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { Plus, Pencil, Trash2, Search, Stethoscope } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY_FORM = { name: '', specialization: '', phone: '', email: '', experience_years: '' }

function DoctorForm({ initial = EMPTY_FORM, onSubmit, loading, onCancel }) {
  const [form, setForm]     = useState(initial)
  const [errors, setErrors] = useState({})

  const set = (e) => {
    setErrors(p => ({ ...p, [e.target.name]: '' }))
    setForm(p => ({ ...p, [e.target.name]: e.target.value }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim())           e.name           = 'Name is required.'
    if (!form.specialization.trim()) e.specialization = 'Specialization is required.'
    return e
  }

  const submit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    onSubmit({ ...form, experience_years: parseInt(form.experience_years) || 0 })
  }

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="grid-2">
        <div className="form-group">
          <label className="form-label">Full Name *</label>
          <input name="name" className={`form-input ${errors.name ? 'input-error' : ''}`}
            placeholder="Dr. Jane Smith" value={form.name} onChange={set} />
          {errors.name && <span className="form-error">{errors.name}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Specialization *</label>
          <input name="specialization" className={`form-input ${errors.specialization ? 'input-error' : ''}`}
            placeholder="Cardiology" value={form.specialization} onChange={set} />
          {errors.specialization && <span className="form-error">{errors.specialization}</span>}
        </div>
      </div>
      <div className="grid-2">
        <div className="form-group">
          <label className="form-label">Email</label>
          <input name="email" type="email" className="form-input" placeholder="doctor@hospital.com" value={form.email} onChange={set} />
        </div>
        <div className="form-group">
          <label className="form-label">Phone</label>
          <input name="phone" className="form-input" placeholder="9123456789" value={form.phone} onChange={set} />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Years of Experience</label>
        <input name="experience_years" type="number" min="0" max="70" className="form-input"
          placeholder="10" value={form.experience_years} onChange={set} />
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
        <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading}>
          {loading ? 'Saving…' : 'Save Doctor'}
        </button>
      </div>
    </form>
  )
}

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [delItem, setDelItem]   = useState(null)
  const [saving, setSaving]     = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await doctorAPI.getAll()
      setDoctors(res.data.doctors)
    } catch { toast.error('Failed to load doctors.') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = doctors.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.specialization.toLowerCase().includes(search.toLowerCase()) ||
    (d.email || '').toLowerCase().includes(search.toLowerCase())
  )

  const handleCreate = async (data) => {
    setSaving(true)
    try {
      await doctorAPI.create(data)
      toast.success('Doctor added!')
      setShowAdd(false)
      load()
    } catch { toast.error('Failed to create doctor.') }
    finally { setSaving(false) }
  }

  const handleUpdate = async (data) => {
    setSaving(true)
    try {
      await doctorAPI.update(editItem.id, data)
      toast.success('Doctor updated!')
      setEditItem(null)
      load()
    } catch { toast.error('Failed to update doctor.') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await doctorAPI.delete(delItem.id)
      toast.success('Doctor deleted.')
      setDelItem(null)
      load()
    } catch { toast.error('Failed to delete doctor.') }
    finally { setDeleting(false) }
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h2 className="page-title">Doctors</h2>
          <p className="page-subtitle">{doctors.length} doctor{doctors.length !== 1 ? 's' : ''} registered</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={16} /> Add Doctor
        </button>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
        <Search size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate)' }} />
        <input className="form-input" style={{ paddingLeft: '2.5rem' }}
          placeholder="Search doctors by name, specialization…"
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="grid-3">
          {Array(6).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 160, borderRadius: 16 }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <Stethoscope size={48} />
          <h3>{search ? 'No doctors match your search.' : 'No doctors yet.'}</h3>
          <p>{search ? 'Try a different keyword.' : 'Click "Add Doctor" to register the first doctor.'}</p>
          {!search && <button className="btn btn-primary" onClick={() => setShowAdd(true)}><Plus size={15}/>Add Doctor</button>}
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map((d) => (
            <div key={d.id} className="card doctor-card">
              <div className="doctor-card__avatar">
                {d.name[0]}
                <div className="doctor-card__pulse" />
              </div>
              <h3 className="doctor-card__name">Dr. {d.name}</h3>
              <span className="badge badge-green" style={{ marginBottom: '0.5rem' }}>{d.specialization}</span>
              <div className="doctor-card__meta">
                {d.experience_years > 0 && <span>{d.experience_years} yrs experience</span>}
                {d.phone && <span>{d.phone}</span>}
                {d.email && <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.email}</span>}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={() => setEditItem(d)}>
                  <Pencil size={13} /> Edit
                </button>
                <button className="btn btn-danger btn-sm" style={{ flex: 1 }} onClick={() => setDelItem(d)}>
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add New Doctor">
        <DoctorForm onSubmit={handleCreate} loading={saving} onCancel={() => setShowAdd(false)} />
      </Modal>

      <Modal isOpen={!!editItem} onClose={() => setEditItem(null)} title="Edit Doctor">
        {editItem && (
          <DoctorForm
            initial={{ name: editItem.name, specialization: editItem.specialization,
                       phone: editItem.phone, email: editItem.email, experience_years: editItem.experience_years }}
            onSubmit={handleUpdate} loading={saving} onCancel={() => setEditItem(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!delItem} onClose={() => setDelItem(null)}
        onConfirm={handleDelete} loading={deleting}
        title="Delete Doctor?"
        message={`Are you sure you want to remove "Dr. ${delItem?.name}"? This will remove all their patient assignments.`}
      />
    </div>
  )
}