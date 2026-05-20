import { useState, useEffect, useCallback } from 'react'
import { patientAPI } from '../services/api'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { Plus, Pencil, Trash2, Users, Search, User } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY_FORM = { name: '', age: '', gender: 'Male', address: '', phone: '', medical_history: '' }

function PatientForm({ initial = EMPTY_FORM, onSubmit, loading, onCancel }) {
  const [form, setForm]   = useState(initial)
  const [errors, setErrors] = useState({})

  const set = (e) => {
    setErrors(p => ({ ...p, [e.target.name]: '' }))
    setForm(p => ({ ...p, [e.target.name]: e.target.value }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim())  e.name = 'Name is required.'
    if (!form.age)          e.age  = 'Age is required.'
    else if (form.age < 1 || form.age > 150) e.age = 'Age must be 1-150.'
    return e
  }

  const submit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    onSubmit({ ...form, age: parseInt(form.age) })
  }

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="grid-2">
        <div className="form-group">
          <label className="form-label">Full Name *</label>
          <input name="name" className={`form-input ${errors.name ? 'input-error' : ''}`}
            placeholder="Alice Smith" value={form.name} onChange={set} />
          {errors.name && <span className="form-error">{errors.name}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Age *</label>
          <input name="age" type="number" min="1" max="150" className={`form-input ${errors.age ? 'input-error' : ''}`}
            placeholder="30" value={form.age} onChange={set} />
          {errors.age && <span className="form-error">{errors.age}</span>}
        </div>
      </div>
      <div className="grid-2">
        <div className="form-group">
          <label className="form-label">Gender</label>
          <select name="gender" className="form-select" value={form.gender} onChange={set}>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Phone</label>
          <input name="phone" className="form-input" placeholder="9876543210" value={form.phone} onChange={set} />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Address</label>
        <input name="address" className="form-input" placeholder="123 Main St, City" value={form.address} onChange={set} />
      </div>
      <div className="form-group">
        <label className="form-label">Medical History</label>
        <textarea name="medical_history" className="form-textarea"
          placeholder="Diabetes, Hypertension…" value={form.medical_history} onChange={set} />
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
        <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading}>
          {loading ? 'Saving…' : 'Save Patient'}
        </button>
      </div>
    </form>
  )
}

export default function PatientsPage() {
  const [patients, setPatients] = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [showAdd, setShowAdd]   = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [delItem, setDelItem]   = useState(null)
  const [saving, setSaving]     = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await patientAPI.getAll()
      setPatients(res.data.patients)
    } catch { toast.error('Failed to load patients.') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.gender.toLowerCase().includes(search.toLowerCase()) ||
    (p.medical_history || '').toLowerCase().includes(search.toLowerCase())
  )

  const handleCreate = async (data) => {
    setSaving(true)
    try {
      await patientAPI.create(data)
      toast.success('Patient added successfully!')
      setShowAdd(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.errors?.age?.[0] || 'Failed to create patient.')
    } finally { setSaving(false) }
  }

  const handleUpdate = async (data) => {
    setSaving(true)
    try {
      await patientAPI.update(editItem.id, data)
      toast.success('Patient updated!')
      setEditItem(null)
      load()
    } catch { toast.error('Failed to update patient.') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await patientAPI.delete(delItem.id)
      toast.success('Patient deleted.')
      setDelItem(null)
      load()
    } catch { toast.error('Failed to delete patient.') }
    finally { setDeleting(false) }
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h2 className="page-title">Patients</h2>
          <p className="page-subtitle">{patients.length} patient{patients.length !== 1 ? 's' : ''} in the system</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={16} /> Add Patient
        </button>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
        <Search size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate)' }} />
        <input
          className="form-input"
          style={{ paddingLeft: '2.5rem' }}
          placeholder="Search patients by name, gender, history…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 56, borderRadius: 10 }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <User size={48} />
          <h3>{search ? 'No patients match your search.' : 'No patients yet.'}</h3>
          <p>{search ? 'Try a different keyword.' : 'Click "Add Patient" to create your first record.'}</p>
          {!search && <button className="btn btn-primary" onClick={() => setShowAdd(true)}><Plus size={15}/>Add Patient</button>}
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Phone</th>
                <th>Medical History</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => (
                <tr key={p.id}>
                  <td style={{ color: 'var(--slate)', fontWeight: 500 }}>{i + 1}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <div style={{
                        width: 30, height: 30, borderRadius: '50%',
                        background: 'var(--teal-glow)', color: 'var(--teal)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.78rem', fontWeight: 700, flexShrink: 0,
                        border: '1px solid rgba(0,180,216,0.25)',
                      }}>{p.name[0]}</div>
                      <span style={{ fontWeight: 500 }}>{p.name}</span>
                    </div>
                  </td>
                  <td>{p.age}</td>
                  <td><span className="badge badge-teal">{p.gender}</span></td>
                  <td style={{ color: 'var(--slate-light)' }}>{p.phone || '—'}</td>
                  <td style={{ maxWidth: 200 }}>
                    <span style={{ color: 'var(--slate-light)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.medical_history || '—'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button className="btn btn-ghost btn-icon btn-sm" title="Edit" onClick={() => setEditItem(p)}>
                        <Pencil size={14} />
                      </button>
                      <button className="btn btn-danger btn-icon btn-sm" title="Delete" onClick={() => setDelItem(p)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add New Patient">
        <PatientForm onSubmit={handleCreate} loading={saving} onCancel={() => setShowAdd(false)} />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editItem} onClose={() => setEditItem(null)} title="Edit Patient">
        {editItem && (
          <PatientForm
            initial={{ name: editItem.name, age: editItem.age, gender: editItem.gender,
                       address: editItem.address, phone: editItem.phone, medical_history: editItem.medical_history }}
            onSubmit={handleUpdate} loading={saving} onCancel={() => setEditItem(null)}
          />
        )}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!delItem}
        onClose={() => setDelItem(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Patient?"
        message={`Are you sure you want to delete "${delItem?.name}"? This will also remove all their doctor assignments.`}
      />
    </div>
  )
}