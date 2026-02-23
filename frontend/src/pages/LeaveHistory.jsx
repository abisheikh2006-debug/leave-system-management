// ============================================================
// src/pages/LeaveHistory.jsx - View All My Leave Requests
// ============================================================

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { leaveAPI } from '../services/api'

function LeaveHistory() {
  const [leaves, setLeaves] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelMsg, setCancelMsg] = useState('')

  useEffect(() => {
    fetchLeaves()
  }, [])

  const fetchLeaves = async () => {
    try {
      const res = await leaveAPI.getAll()
      setLeaves(res.data)
    } catch (err) {
      console.error('Failed to fetch leaves:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this leave request?')) return
    try {
      await leaveAPI.cancel(id)
      setCancelMsg('Leave cancelled successfully')
      fetchLeaves() // Refresh the list
    } catch (err) {
      setCancelMsg(err.response?.data?.message || 'Failed to cancel leave')
    }
  }

  const getStatusColor = (status) => {
    const colors = { pending: '#f59e0b', approved: '#10b981', rejected: '#ef4444', cancelled: '#6b7280' }
    return colors[status] || '#6b7280'
  }

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <Link to="/dashboard" style={styles.backLink}>← Dashboard</Link>
        <h1 style={styles.navTitle}>My Leave History</h1>
        <Link to="/apply-leave" style={styles.applyBtn}>+ Apply Leave</Link>
      </nav>

      <div style={styles.content}>
        {cancelMsg && <div style={styles.msg}>{cancelMsg}</div>}

        <div style={styles.card}>
          <h2 style={styles.title}>All Leave Requests</h2>

          {loading ? (
            <p>Loading...</p>
          ) : leaves.length === 0 ? (
            <div style={styles.empty}>
              <p>No leave requests found.</p>
              <Link to="/apply-leave" style={styles.emptyBtn}>Apply for Leave</Link>
            </div>
          ) : (
            <div style={styles.tableWrap}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.thead}>
                    <th style={styles.th}>Type</th>
                    <th style={styles.th}>Start Date</th>
                    <th style={styles.th}>End Date</th>
                    <th style={styles.th}>Days</th>
                    <th style={styles.th}>Reason</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map(leave => (
                    <tr key={leave._id} style={styles.tr}>
                      <td style={styles.td}><span style={styles.type}>{leave.leaveType}</span></td>
                      <td style={styles.td}>{new Date(leave.startDate).toLocaleDateString()}</td>
                      <td style={styles.td}>{new Date(leave.endDate).toLocaleDateString()}</td>
                      <td style={styles.td}>{leave.numberOfDays}</td>
                      <td style={{ ...styles.td, maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{leave.reason}</td>
                      <td style={styles.td}>
                        <span style={{ ...styles.badge, backgroundColor: getStatusColor(leave.status) }}>
                          {leave.status}
                        </span>
                      </td>
                      <td style={styles.td}>
                        {leave.status === 'pending' && (
                          <button onClick={() => handleCancel(leave._id)} style={styles.cancelBtn}>
                            Cancel
                          </button>
                        )}
                        {leave.status !== 'pending' && <span style={styles.na}>—</span>}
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
  navTitle: { color: 'white', margin: 0, fontSize: '18px', flex: 1 },
  applyBtn: { backgroundColor: 'rgba(255,255,255,0.2)', color: 'white', textDecoration: 'none', padding: '6px 14px', borderRadius: '6px', fontSize: '14px' },
  content: { maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' },
  msg: { backgroundColor: '#d1fae5', color: '#065f46', padding: '12px', borderRadius: '6px', marginBottom: '16px' },
  card: { backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  title: { fontSize: '18px', color: '#1f2937', marginTop: 0, marginBottom: '20px' },
  tableWrap: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { backgroundColor: '#f9fafb' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' },
  tr: { borderTop: '1px solid #f3f4f6' },
  td: { padding: '12px 16px', fontSize: '14px', color: '#374151' },
  type: { textTransform: 'capitalize' },
  badge: { color: 'white', padding: '2px 10px', borderRadius: '99px', fontSize: '12px', fontWeight: '500' },
  cancelBtn: { backgroundColor: '#fde8e8', color: '#c53030', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' },
  na: { color: '#9ca3af' },
  empty: { textAlign: 'center', padding: '40px', color: '#9ca3af' },
  emptyBtn: { backgroundColor: '#1a73e8', color: 'white', textDecoration: 'none', padding: '10px 20px', borderRadius: '6px', fontSize: '14px', display: 'inline-block', marginTop: '12px' }
}

export default LeaveHistory
