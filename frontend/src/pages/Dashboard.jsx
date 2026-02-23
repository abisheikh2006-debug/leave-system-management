// ============================================================
// src/pages/Dashboard.jsx - Main Dashboard
// ============================================================

import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { leaveAPI, userAPI } from '../services/api'

function Dashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const [profile, setProfile] = useState(null)
  const [recentLeaves, setRecentLeaves] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, leavesRes] = await Promise.all([
          userAPI.getMe(),
          leaveAPI.getAll()
        ])
        setProfile(profileRes.data)
        setRecentLeaves(leavesRes.data.slice(0, 5)) // Show 5 most recent
      } catch (err) {
        console.error('Dashboard error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const getStatusColor = (status) => {
    const colors = { pending: '#f59e0b', approved: '#10b981', rejected: '#ef4444', cancelled: '#6b7280' }
    return colors[status] || '#6b7280'
  }

  if (loading) return <div style={styles.loading}>Loading dashboard...</div>

  return (
    <div style={styles.page}>
      {/* NAVBAR */}
      <nav style={styles.nav}>
        <h1 style={styles.navTitle}>Leave Management System</h1>
        <div style={styles.navLinks}>
          <Link to="/apply-leave" style={styles.navLink}>Apply Leave</Link>
          <Link to="/leave-history" style={styles.navLink}>My Leaves</Link>
          {(user.role === 'admin' || user.role === 'manager') && (
            <Link to="/admin" style={styles.navLink}>Admin Panel</Link>
          )}
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </nav>

      <div style={styles.content}>
        {/* WELCOME */}
        <h2 style={styles.welcome}>Welcome back, {user.name}! 👋</h2>
        <p style={styles.subtitle}>Role: <strong>{user.role}</strong> | Department: <strong>{user.department || 'Not set'}</strong></p>

        {/* LEAVE BALANCE CARDS */}
        {profile && (
          <div style={styles.cards}>
            {[
              { label: 'Annual Leave', value: profile.leaveBalance?.annual || 0, color: '#1a73e8' },
              { label: 'Sick Leave', value: profile.leaveBalance?.sick || 0, color: '#10b981' },
              { label: 'Casual Leave', value: profile.leaveBalance?.casual || 0, color: '#f59e0b' },
            ].map(card => (
              <div key={card.label} style={{ ...styles.card, borderTop: `4px solid ${card.color}` }}>
                <div style={{ ...styles.cardNumber, color: card.color }}>{card.value}</div>
                <div style={styles.cardLabel}>{card.label}</div>
                <div style={styles.cardSub}>Days Remaining</div>
              </div>
            ))}
          </div>
        )}

        {/* QUICK ACTIONS */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Quick Actions</h3>
          <div style={styles.actions}>
            <Link to="/apply-leave" style={styles.actionBtn}>+ Apply for Leave</Link>
            <Link to="/leave-history" style={styles.actionBtnOutline}>View All Leaves</Link>
          </div>
        </div>

        {/* RECENT LEAVES */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Recent Leave Requests</h3>
          {recentLeaves.length === 0 ? (
            <p style={styles.empty}>No leave requests yet. Apply for your first leave!</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeader}>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>From</th>
                  <th style={styles.th}>To</th>
                  <th style={styles.th}>Days</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentLeaves.map(leave => (
                  <tr key={leave._id} style={styles.tableRow}>
                    <td style={styles.td}>{leave.leaveType}</td>
                    <td style={styles.td}>{new Date(leave.startDate).toLocaleDateString()}</td>
                    <td style={styles.td}>{new Date(leave.endDate).toLocaleDateString()}</td>
                    <td style={styles.td}>{leave.numberOfDays}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, backgroundColor: getStatusColor(leave.status) }}>
                        {leave.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', backgroundColor: '#f0f2f5' },
  loading: { textAlign: 'center', padding: '50px', fontSize: '18px' },
  nav: { backgroundColor: '#1a73e8', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px' },
  navTitle: { color: 'white', margin: 0, fontSize: '18px' },
  navLinks: { display: 'flex', gap: '16px', alignItems: 'center' },
  navLink: { color: 'rgba(255,255,255,0.9)', textDecoration: 'none', fontSize: '14px' },
  logoutBtn: { backgroundColor: 'rgba(255,255,255,0.2)', color: 'white', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
  content: { maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' },
  welcome: { fontSize: '24px', color: '#1f2937', marginBottom: '4px' },
  subtitle: { color: '#6b7280', marginBottom: '32px' },
  cards: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '32px' },
  card: { backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', textAlign: 'center' },
  cardNumber: { fontSize: '48px', fontWeight: 'bold' },
  cardLabel: { fontSize: '16px', fontWeight: '600', color: '#374151', marginTop: '4px' },
  cardSub: { fontSize: '13px', color: '#9ca3af', marginTop: '2px' },
  section: { backgroundColor: 'white', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  sectionTitle: { fontSize: '18px', color: '#1f2937', marginTop: 0, marginBottom: '16px' },
  actions: { display: 'flex', gap: '12px' },
  actionBtn: { backgroundColor: '#1a73e8', color: 'white', textDecoration: 'none', padding: '10px 20px', borderRadius: '6px', fontSize: '14px' },
  actionBtnOutline: { backgroundColor: 'white', color: '#1a73e8', textDecoration: 'none', padding: '10px 20px', borderRadius: '6px', fontSize: '14px', border: '1px solid #1a73e8' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tableHeader: { backgroundColor: '#f9fafb' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' },
  tableRow: { borderTop: '1px solid #f3f4f6' },
  td: { padding: '12px 16px', fontSize: '14px', color: '#374151' },
  badge: { color: 'white', padding: '2px 10px', borderRadius: '99px', fontSize: '12px', fontWeight: '500' },
  empty: { color: '#9ca3af', textAlign: 'center', padding: '24px' }
}

export default Dashboard
