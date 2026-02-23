// ============================================================
// src/pages/ApplyLeave.jsx - Apply for Leave Form
// ============================================================

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { leaveAPI } from '../services/api'

function ApplyLeave() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    leaveType: 'annual',
    startDate: '',
    endDate: '',
    reason: ''
  })
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  // Calculate number of days between two dates
  const getDays = () => {
    if (!formData.startDate || !formData.endDate) return 0
    const start = new Date(formData.startDate)
    const end = new Date(formData.endDate)
    return Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      return setError('End date cannot be before start date!')
    }

    setLoading(true)
    try {
      await leaveAPI.apply(formData)
      setSuccess('Leave application submitted successfully! ✅')
      setFormData({ leaveType: 'annual', startDate: '', endDate: '', reason: '' })
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit leave. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <Link to="/dashboard" style={styles.backLink}>← Back to Dashboard</Link>
        <h1 style={styles.navTitle}>Apply for Leave</h1>
      </nav>

      <div style={styles.content}>
        <div style={styles.card}>
          <h2 style={styles.title}>Leave Application Form</h2>

          {success && <div style={styles.success}>{success}</div>}
          {error && <div style={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={styles.field}>
              <label style={styles.label}>Leave Type</label>
              <select name="leaveType" value={formData.leaveType} onChange={handleChange} style={styles.input}>
                <option value="annual">Annual Leave</option>
                <option value="sick">Sick Leave</option>
                <option value="casual">Casual Leave</option>
                <option value="maternity">Maternity Leave</option>
                <option value="paternity">Paternity Leave</option>
                <option value="unpaid">Unpaid Leave</option>
              </select>
            </div>

            <div style={styles.row}>
              <div style={styles.field}>
                <label style={styles.label}>Start Date</label>
                <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} style={styles.input} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>End Date</label>
                <input type="date" name="endDate" value={formData.endDate} onChange={handleChange} style={styles.input} required />
              </div>
            </div>

            {getDays() > 0 && (
              <div style={styles.daysInfo}>
                📅 Total: <strong>{getDays()} day(s)</strong>
              </div>
            )}

            <div style={styles.field}>
              <label style={styles.label}>Reason for Leave</label>
              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                style={{ ...styles.input, height: '100px', resize: 'vertical' }}
                placeholder="Please describe the reason for your leave request..."
                required
              />
            </div>

            <div style={styles.buttons}>
              <button type="submit" style={styles.submitBtn} disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
              <Link to="/dashboard" style={styles.cancelBtn}>Cancel</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', backgroundColor: '#f0f2f5' },
  nav: { backgroundColor: '#1a73e8', padding: '0 24px', display: 'flex', alignItems: 'center', gap: '24px', height: '64px' },
  backLink: { color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontSize: '14px' },
  navTitle: { color: 'white', margin: 0, fontSize: '18px' },
  content: { maxWidth: '600px', margin: '0 auto', padding: '32px 24px' },
  card: { backgroundColor: 'white', padding: '32px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  title: { fontSize: '20px', color: '#1f2937', marginTop: 0, marginBottom: '24px' },
  success: { backgroundColor: '#d1fae5', color: '#065f46', padding: '12px', borderRadius: '6px', marginBottom: '16px' },
  error: { backgroundColor: '#fde8e8', color: '#c53030', padding: '12px', borderRadius: '6px', marginBottom: '16px' },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  field: { marginBottom: '16px' },
  label: { display: 'block', marginBottom: '6px', fontWeight: '500', color: '#374151', fontSize: '14px' },
  input: { width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' },
  daysInfo: { backgroundColor: '#eff6ff', padding: '12px', borderRadius: '6px', marginBottom: '16px', color: '#1d4ed8', fontSize: '14px' },
  buttons: { display: 'flex', gap: '12px', marginTop: '8px' },
  submitBtn: { flex: 1, padding: '12px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', cursor: 'pointer' },
  cancelBtn: { padding: '12px 24px', color: '#6b7280', textDecoration: 'none', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', display: 'flex', alignItems: 'center' }
}

export default ApplyLeave
