import React, { useEffect, useState } from 'react';
import { adminAPI } from '../services/api';
import Alert from '../components/Alert';

const s = {
  page: { padding: '2rem', maxWidth: '1100px', margin: '0 auto' },
  title: { fontSize: '1.5rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.5rem' },
  sub: { color: '#64748b', marginBottom: '2rem', fontSize: '0.9rem' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '2rem' },
  statCard: { background: '#fff', borderRadius: '10px', padding: '1.25rem', boxShadow: '0 1px 6px rgba(0,0,0,.06)', textAlign: 'center' },
  statNum: { fontSize: '1.75rem', fontWeight: 700, color: '#1e293b' },
  statLabel: { fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '.05em', marginTop: '0.25rem' },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,.07)' },
  th: { padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.78rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '.05em', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' },
  td: { padding: '0.85rem 1rem', borderBottom: '1px solid #f1f5f9', fontSize: '0.875rem', color: '#1e293b' },
  badge: (color) => ({ background: color + '18', color, fontSize: '0.73rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', display: 'inline-block' }),
  actionBtn: (color) => ({ background: color + '15', color, border: 'none', padding: '0.3rem 0.75rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500, marginRight: '0.4rem' }),
  pagination: { display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '1.5rem', alignItems: 'center' },
  pageBtn: { padding: '0.4rem 0.9rem', border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', background: '#fff', color: '#475569', fontSize: '0.85rem' },
};

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({});
  const [adminStats, setAdminStats] = useState(null);
  const [page, setPage] = useState(1);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersRes, statsRes] = await Promise.all([
        adminAPI.getUsers({ page, limit: 10 }),
        adminAPI.getStats(),
      ]);
      setUsers(usersRes.data.data.users);
      setPagination(usersRes.data.pagination);
      setAdminStats(statsRes.data.data.stats);
    } catch (err) {
      setAlert({ type: 'error', message: 'Failed to load admin data' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [page]);

  const handleRoleToggle = async (userId, currentRole) => {
    const newRole = currentRole === 'ADMIN' ? 'USER' : 'ADMIN';
    try {
      await adminAPI.updateRole(userId, newRole);
      setAlert({ type: 'success', message: `Role updated to ${newRole}` });
      loadData();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Failed to update role' });
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      const { data } = await adminAPI.toggleStatus(userId);
      setAlert({ type: 'success', message: data.message });
      loadData();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Failed to toggle status' });
    }
  };

  return (
    <div style={s.page}>
      <h1 style={s.title}>Admin Panel</h1>
      <p style={s.sub}>Manage users and view system statistics</p>

      <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />

      {adminStats && (
        <div style={s.statsGrid}>
          <div style={s.statCard}>
            <div style={s.statNum}>{adminStats.totalUsers}</div>
            <div style={s.statLabel}>Total Users</div>
          </div>
          <div style={s.statCard}>
            <div style={s.statNum}>{adminStats.totalTasks}</div>
            <div style={s.statLabel}>Total Tasks</div>
          </div>
          {Object.entries(adminStats.tasksByStatus || {}).map(([status, count]) => (
            <div key={status} style={s.statCard}>
              <div style={s.statNum}>{count}</div>
              <div style={s.statLabel}>{status.replace('_', ' ')}</div>
            </div>
          ))}
        </div>
      )}

      <table style={s.table}>
        <thead>
          <tr>
            <th style={s.th}>Name</th>
            <th style={s.th}>Email</th>
            <th style={s.th}>Role</th>
            <th style={s.th}>Status</th>
            <th style={s.th}>Tasks</th>
            <th style={s.th}>Joined</th>
            <th style={s.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td style={s.td}>{user.name}</td>
              <td style={s.td}>{user.email}</td>
              <td style={s.td}>
                <span style={s.badge(user.role === 'ADMIN' ? '#8b5cf6' : '#3b82f6')}>{user.role}</span>
              </td>
              <td style={s.td}>
                <span style={s.badge(user.isActive ? '#22c55e' : '#ef4444')}>{user.isActive ? 'Active' : 'Inactive'}</span>
              </td>
              <td style={s.td}>{user._count?.tasks ?? 0}</td>
              <td style={s.td}>{new Date(user.createdAt).toLocaleDateString()}</td>
              <td style={s.td}>
                <button style={s.actionBtn('#8b5cf6')} onClick={() => handleRoleToggle(user.id, user.role)}>
                  {user.role === 'ADMIN' ? '→ User' : '→ Admin'}
                </button>
                <button style={s.actionBtn(user.isActive ? '#ef4444' : '#22c55e')} onClick={() => handleToggleStatus(user.id)}>
                  {user.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {pagination.totalPages > 1 && (
        <div style={s.pagination}>
          <button style={s.pageBtn} disabled={!pagination.hasPrev} onClick={() => setPage((p) => p - 1)}>Previous</button>
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Page {pagination.page} of {pagination.totalPages}</span>
          <button style={s.pageBtn} disabled={!pagination.hasNext} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
