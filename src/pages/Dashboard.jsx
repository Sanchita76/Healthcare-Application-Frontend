import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { patientAPI, doctorAPI, mappingAPI } from '../services/api'
import { Users, Stethoscope, GitMerge, TrendingUp, ArrowRight, Activity } from 'lucide-react'
import './Dashboard.css'

function StatCard({ icon: Icon, label, value, color, to, loading }) {
  return (
    <Link to={to} className="stat-card">
      <div className="stat-card__icon" style={{ background: color.bg, border: `1px solid ${color.border}` }}>
        <Icon size={22} color={color.text} strokeWidth={1.75} />
      </div>
      <div className="stat-card__body">
        {loading
          ? <div className="skeleton" style={{ height: 36, width: 60, marginBottom: 6 }} />
          : <div className="stat-value">{value}</div>
        }
        <div className="stat-label">{label}</div>
      </div>
      <ArrowRight size={16} className="stat-card__arrow" color={color.text} />
    </Link>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats]     = useState({ patients: 0, doctors: 0, mappings: 0 })
  const [loading, setLoading] = useState(true)
  const [recentPatients, setRecentPatients] = useState([])
  const [recentDoctors,  setRecentDoctors]  = useState([])

  useEffect(() => {
    async function load() {
      try {
        const [pRes, dRes, mRes] = await Promise.all([
          patientAPI.getAll(),
          doctorAPI.getAll(),
          mappingAPI.getAll(),
        ])
        setStats({
          patients: pRes.data.count,
          doctors:  dRes.data.count,
          mappings: mRes.data.count,
        })
        setRecentPatients(pRes.data.patients.slice(0, 4))
        setRecentDoctors(dRes.data.doctors.slice(0, 4))
      } catch {
        // errors handled by axios interceptor
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="dashboard fade-in">
      {/* Header */}
      <div className="dashboard__header">
        <div>
          <p className="dashboard__greeting">{greeting}</p>
          <h1 className="dashboard__title">{user?.name?.split(' ')[0]} <span className="wave">👋</span></h1>
          <p className="dashboard__subtitle">Here's what's happening in your healthcare system today.</p>
        </div>
        <div className="dashboard__badge">
          <Activity size={14} />
          System Active
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        <StatCard
          icon={Users} label="Total Patients" value={stats.patients} to="/patients" loading={loading}
          color={{ bg: 'rgba(0,180,216,0.1)', border: 'rgba(0,180,216,0.2)', text: 'var(--teal)' }}
        />
        <StatCard
          icon={Stethoscope} label="Total Doctors" value={stats.doctors} to="/doctors" loading={loading}
          color={{ bg: 'rgba(6,214,160,0.1)', border: 'rgba(6,214,160,0.2)', text: 'var(--green)' }}
        />
        <StatCard
          icon={GitMerge} label="Assignments" value={stats.mappings} to="/mappings" loading={loading}
          color={{ bg: 'rgba(255,214,10,0.1)', border: 'rgba(255,214,10,0.2)', text: 'var(--amber)' }}
        />
        <StatCard
          icon={TrendingUp} label="Active Users" value="1" to="/dashboard" loading={false}
          color={{ bg: 'rgba(255,77,109,0.1)', border: 'rgba(255,77,109,0.2)', text: 'var(--red)' }}
        />
      </div>

      {/* Recent rows */}
      <div className="grid-2" style={{ marginTop: '2rem' }}>
        {/* Recent Patients */}
        <div className="card">
          <div className="recent-header">
            <h3><Users size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />Recent Patients</h3>
            <Link to="/patients" className="recent-link">View all <ArrowRight size={13} /></Link>
          </div>
          <div className="divider" />
          {loading
            ? Array(3).fill(0).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 48, marginBottom: 8, borderRadius: 8 }} />
              ))
            : recentPatients.length === 0
            ? <p style={{ color: 'var(--slate)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem 0' }}>No patients yet.</p>
            : recentPatients.map((p) => (
                <div key={p.id} className="recent-row">
                  <div className="recent-avatar recent-avatar--teal">{p.name[0]}</div>
                  <div>
                    <p className="recent-name">{p.name}</p>
                    <p className="recent-meta">{p.gender} · {p.age} yrs</p>
                  </div>
                  <span className="badge badge-teal" style={{ marginLeft: 'auto' }}>Patient</span>
                </div>
              ))
          }
        </div>

        {/* Recent Doctors */}
        <div className="card">
          <div className="recent-header">
            <h3><Stethoscope size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />Recent Doctors</h3>
            <Link to="/doctors" className="recent-link">View all <ArrowRight size={13} /></Link>
          </div>
          <div className="divider" />
          {loading
            ? Array(3).fill(0).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 48, marginBottom: 8, borderRadius: 8 }} />
              ))
            : recentDoctors.length === 0
            ? <p style={{ color: 'var(--slate)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem 0' }}>No doctors yet.</p>
            : recentDoctors.map((d) => (
                <div key={d.id} className="recent-row">
                  <div className="recent-avatar recent-avatar--green">{d.name[0]}</div>
                  <div>
                    <p className="recent-name">Dr. {d.name}</p>
                    <p className="recent-meta">{d.specialization}</p>
                  </div>
                  <span className="badge badge-green" style={{ marginLeft: 'auto' }}>{d.experience_years}y exp</span>
                </div>
              ))
          }
        </div>
      </div>
    </div>
  )
}