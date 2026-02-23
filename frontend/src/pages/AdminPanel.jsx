// ============================================================
// src/pages/AdminPanel.jsx - Admin: View & Approve/Reject Leaves
// ============================================================

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { leaveAPI } from '../services/api'

function AdminPanel() {
  const [leaves, setLeaves] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [filter, setFilter] = useState('pending') // pending, approved, rejected, all

  useEffect(() => {
    fetchLeaves()
  }, [])

  const fetchLeaves = async () => {
    try {
      const res = await leaveAPI.getAll()
      setLeaves(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (id, status) => {
    const comment = status === 'rejected' ? window.prompt('Reason for rejection (optional):') : ''
    try {
      await leaveAPI.updateStatus(id, { status, adminComment: comment || '' })
      setMessage(`Leave ${status} successfully!`)
      fetchLeaves()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Action failed')
    }
  }

  const getStatusColor = (status) => {
    const colors = { pending: '#f59e0b', approved: '#10b981', rejected: '#ef4444', cancelled: '#6b7280' }
    return colors[status] || '#6b7280'
  }

  const filteredLeaves = filter === 'all' ? leaves : leaves.filter(l => l.status === filter)

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <Link to="/dashboard" style={styles.backLink}>← Dashboard</Link>
        <h1 style={styles.navTitle}>Admin Panel</h1>
      </nav>

      <div style={styles.content}>
        {message && <div style={styles.msg}>{message}</div>}

        {/* STATS */}
        <div style={styles.stats}>
          {['all', 'pending', 'approved', 'rejected'].map(s => (
            <button key={s} onClick={() => setFilter(s)} style={{ ...styles.statBtn, ...(filter === s ? styles.statBtnActive : {}) }}>
              {s.charAt(0).toUpperCase() + s.slice(1)} ({s === 'all' ? leaves.length : leaves.filter(l => l.status === s).length})
            </button>
          ))}
        </div>

        <div style={styles.card}>
          <h2 style={styles.title}>Leave Requests</h2>

          {loading ? <p>Loading...</p> : filteredLeaves.length === 0 ? (
            <p style={styles.empty}>No {filter === 'all' ? '' : filter} leave requests found.</p>
          ) : (
            <div style={styles.tableWrap}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thead}>
                    <th style={styles.th}>Employee</th>
                    <th style={styles.th}>Department</th>
                    <th style={styles.th}>Type</th>
                    <th style={styles.th}>Dates</th>
                    <th style={styles.th}>Days</th>
                    <th style={styles.th}>Reason</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeaves.map(leave => (
                    <tr key={leave._id} style={styles.tr}>
                      <td style={styles.td}>
                        <div style={styles.empName}>{leave.employee?.name || 'Unknown'}</div>
                        <div style={styles.empEmail}>{leave.employee?.email}</div>
                      </td>
                      <td style={styles.td}>{leave.employee?.department || '—'}</td>
                      <td style={styles.td} className="capitalize">{leave.leaveType}</td>
                      <td style={styles.td}>
                        {new Date(leave.startDate).toLocaleDateString()} —<br/>
                        {new Date(leave.endDate).toLocaleDateString()}
                      </td>
                      <td style={styles.td}>{leave.numberOfDays}</td>
                      <td style={{ ...styles.td, maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{leave.reason}</td>
                      <td style={styles.td}>
                        <span style={{ ...styles.badge, backgroundColor: getStatusColor(leave.status) }}>
                          {leave.status}
                        </span>
                      </td>
                      <td style={styles.td}>
                        {leave.status === 'pending' && (
                          <div style={styles.actionBtns}>
                            <button onClick={() => handleStatusUpdate(leave._id, 'approved')} style={styles.approveBtn}>
                              ✓ Approve
                            </button>
                            <button onClick={() => handleStatusUpdate(leave._id, 'rejected')} style={styles.rejectBtn}>
                              ✗ Reject
                            </button>
                          </div>
                        )}
                        {leave.status !== 'pending' && (
                          <span style={styles.reviewed}>
                            {leave.status === 'approved' ? '✓ Approved' : '✗ Rejected'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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
  content: { maxWidth: '1200px', margin: '0 auto', padding: '32px 24px' },
  msg: { backgroundColor: '#d1fae5', color: '#065f46', padding: '12px', borderRadius: '6px', marginBottom: '16px' },
  stats: { display: 'flex', gap: '12px', marginBottom: '24px' },
  statBtn: { padding: '10px 20px', borderRadius: '6px', border: '1px solid #ddd', backgroundColor: 'white', cursor: 'pointer', fontSize: '14px', color: '#374151' },
  statBtnActive: { backgroundColor: '#1a73e8', color: 'white', border: '1px solid #1a73e8' },
  card: { backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  title: { fontSize: '18px', color: '#1f2937', marginTop: 0, marginBottom: '20px' },
  tableWrap: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { backgroundColor: '#f9fafb' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' },
  tr: { borderTop: '1px solid #f3f4f6' },
  td: { padding: '12px 16px', fontSize: '14px', color: '#374151', verticalAlign: 'middle' },
  empName: { fontWeight: '500' },
  empEmail: { fontSize: '12px', color: '#9ca3af' },
  badge: { color: 'white', padding: '2px 10px', borderRadius: '99px', fontSize: '12px', fontWeight: '500' },
  actionBtns: { display: 'flex', gap: '6px', flexDirection: 'column' },
  approveBtn: { backgroundColor: '#d1fae5', color: '#065f46', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' },
  rejectBtn: { backgroundColor: '#fde8e8', color: '#c53030', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' },
  reviewed: { fontSize: '12px', color: '#6b7280' },
  empty: { textAlign: 'center', padding: '40px', color: '#9ca3af' }
}

export default AdminPanel
