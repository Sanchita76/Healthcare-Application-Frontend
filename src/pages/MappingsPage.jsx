import { useState, useEffect, useCallback } from 'react'
import { mappingAPI, patientAPI, doctorAPI } from '../services/api'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { Plus, Trash2, GitMerge, Search, User, Stethoscope } from 'lucide-react'
import toast from 'react-hot-toast'

function AssignForm({ patients, doctors, onSubmit, loading, onCancel }) {
  const [form, setForm]     = useState({ patient: '', doctor: '', notes: '' })
  const [errors, setErrors] = useState({})

  const set = (e) => {
    setErrors(p => ({ ...p, [e.target.name]: '' }))
    setForm(p => ({ ...p, [e.target.name]: e.target.value }))
  }

  const validate = () => {
    const e = {}
    if (!form.patient) e.patient = 'Please select a patient.'
    if (!form.doctor)  e.doctor  = 'Please select a doctor.'
    return e
  }

  const submit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    onSubmit({ patient: parseInt(form.patient), doctor: parseInt(form.doctor), notes: form.notes })
  }

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="form-group">
        <label className="form-label">Select Patient *</label>
        <select name="patient" className={`form-select ${errors.patient ? 'input-error' : ''}`} value={form.patient} onChange={set}>
          <option value="">— Choose a patient —</option>
          {patients.map(p => <option key={p.id} value={p.id}>{p.name} (Age: {p.age})</option>)}
        </select>
        {errors.patient && <span className="form-error">{errors.patient}</span>}
      </div>
      <div className="form-group">
        <label className="form-label">Select Doctor *</label>
        <select name="doctor" className={`form-select ${errors.doctor ? 'input-error' : ''}`} value={form.doctor} onChange={set}>
          <option value="">— Choose a doctor —</option>
          {doctors.map(d => <option key={d.id} value={d.id}>Dr. {d.name} — {d.specialization}</option>)}
        </select>
        {errors.doctor && <span className="form-error">{errors.doctor}</span>}
      </div>
      <div className="form-group">
        <label className="form-label">Notes (optional)</label>
        <textarea name="notes" className="form-textarea" placeholder="Primary care, referral reason…" value={form.notes} onChange={set} />
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
        <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading}>
          {loading ? 'Assigning…' : 'Assign Doctor'}
        </button>
      </div>
    </form>
  )
}

export default function MappingsPage() {
  const [mappings, setMappings] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors,  setDoctors]  = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [showAdd, setShowAdd]   = useState(false)
  const [delItem, setDelItem]   = useState(null)
  const [saving, setSaving]     = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [mRes, pRes, dRes] = await Promise.all([
        mappingAPI.getAll(),
        patientAPI.getAll(),
        doctorAPI.getAll(),
      ])
      setMappings(mRes.data.mappings)
      setPatients(pRes.data.patients)
      setDoctors(dRes.data.doctors)
    } catch { toast.error('Failed to load assignments.') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = mappings.filter(m =>
    m.patient_detail?.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.doctor_detail?.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.doctor_detail?.specialization?.toLowerCase().includes(search.toLowerCase())
  )

  const handleAssign = async (data) => {
    setSaving(true)
    try {
      await mappingAPI.create(data)
      toast.success('Doctor assigned to patient!')
      setShowAdd(false)
      load()
    } catch (err) {
      const msg = err.response?.data?.errors?.non_field_errors?.[0]
             || err.response?.data?.errors?.detail
             || Object.values(err.response?.data?.errors || {})[0]?.[0]
             || 'Assignment failed.'
      toast.error(msg)
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await mappingAPI.delete(delItem.id)
      toast.success('Assignment removed.')
      setDelItem(null)
      load()
    } catch { toast.error('Failed to remove assignment.') }
    finally { setDeleting(false) }
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h2 className="page-title">Assignments</h2>
          <p className="page-subtitle">{mappings.length} patient-doctor assignment{mappings.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={16} /> Assign Doctor
        </button>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
        <Search size={16} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate)' }} />
        <input className="form-input" style={{ paddingLeft: '2.5rem' }}
          placeholder="Search by patient name, doctor name, specialization…"
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 64, borderRadius: 10 }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <GitMerge size={48} />
          <h3>{search ? 'No assignments match your search.' : 'No assignments yet.'}</h3>
          <p>{search ? 'Try a different keyword.' : 'Click "Assign Doctor" to link a doctor to a patient.'}</p>
          {!search && (
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
              <Plus size={15} /> Assign Doctor
            </button>
          )}
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Notes</th>
                <th>Assigned</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m, i) => (
                <tr key={m.id}>
                  <td style={{ color: 'var(--slate)', fontWeight: 500 }}>{i + 1}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%',
                        background: 'var(--teal-glow)', color: 'var(--teal)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.72rem', fontWeight: 700, flexShrink: 0,
                        border: '1px solid rgba(0,180,216,0.25)',
                      }}>
                        {m.patient_detail?.name?.[0] || <User size={12}/>}
                      </div>
                      <div>
                        <p style={{ fontWeight: 500, fontSize: '0.88rem' }}>{m.patient_detail?.name}</p>
                        <p style={{ fontSize: '0.73rem', color: 'var(--slate)' }}>
                          {m.patient_detail?.gender} · {m.patient_detail?.age} yrs
                        </p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%',
                        background: 'var(--green-soft)', color: 'var(--green)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.72rem', fontWeight: 700, flexShrink: 0,
                        border: '1px solid rgba(6,214,160,0.25)',
                      }}>
                        {m.doctor_detail?.name?.[0] || <Stethoscope size={12}/>}
                      </div>
                      <p style={{ fontWeight: 500, fontSize: '0.88rem' }}>Dr. {m.doctor_detail?.name}</p>
                    </div>
                  </td>
                  <td><span className="badge badge-green">{m.doctor_detail?.specialization}</span></td>
                  <td style={{ color: 'var(--slate-light)', fontSize: '0.83rem' }}>{m.notes || '—'}</td>
                  <td style={{ color: 'var(--slate)', fontSize: '0.8rem' }}>
                    {new Date(m.assigned_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td>
                    <button className="btn btn-danger btn-icon btn-sm" title="Remove assignment" onClick={() => setDelItem(m)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Assign Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Assign Doctor to Patient">
        <AssignForm patients={patients} doctors={doctors} onSubmit={handleAssign} loading={saving} onCancel={() => setShowAdd(false)} />
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!delItem} onClose={() => setDelItem(null)}
        onConfirm={handleDelete} loading={deleting}
        title="Remove Assignment?"
        message={`Remove Dr. ${delItem?.doctor_detail?.name} from patient ${delItem?.patient_detail?.name}?`}
      />
    </div>
  )
}