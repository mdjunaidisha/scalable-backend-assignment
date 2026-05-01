import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { tasksAPI, adminAPI } from '../services/api';
import Alert from '../components/Alert';

const PRIORITY_COLORS = { LOW: '#22c55e', MEDIUM: '#f59e0b', HIGH: '#f97316', URGENT: '#ef4444' };
const STATUS_COLORS = { PENDING: '#64748b', IN_PROGRESS: '#3b82f6', COMPLETED: '#22c55e', CANCELLED: '#ef4444' };

const s = {
  page: { padding: '2rem', maxWidth: '1100px', margin: '0 auto' },
  greeting: { fontSize: '1.6rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.25rem' },
  sub: { color: '#64748b', marginBottom: '2rem', fontSize: '0.95rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' },
  statCard: { background: '#fff', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 1px 6px rgba(0,0,0,.06)', display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  statNum: { fontSize: '2rem', fontWeight: 700, color: '#1e293b' },
  statLabel: { fontSize: '0.82rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '.05em' },
  section: { background: '#fff', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 1px 6px rgba(0,0,0,.06)', marginBottom: '1.5rem' },
  sectionTitle: { fontWeight: 600, fontSize: '1rem', color: '#1e293b', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  taskRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9' },
  badge: (color) => ({ background: color + '20', color, fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px' }),
  emptyState: { textAlign: 'center', padding: '2rem', color: '#94a3b8', fontSize: '0.9rem' },
  viewAll: { color: '#3b82f6', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 500 },
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [adminStats, setAdminStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, tasksRes] = await Promise.all([
          tasksAPI.getStats(),
          tasksAPI.getAll({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
        ]);
        setStats(statsRes.data.data.stats);
        setRecentTasks(tasksRes.data.data.tasks);

        if (user.role === 'ADMIN') {
          const adminRes = await adminAPI.getStats();
          setAdminStats(adminRes.data.data.stats);
        }
      } catch (err) {
        setError('Failed to load dashboard data');
      }
    };
    load();
  }, [user.role]);

  return (
    <div style={s.page}>
      <h1 style={s.greeting}>Hello, {user.name} 👋</h1>
      <p style={s.sub}>Here's your task overview</p>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {stats && (
        <div style={s.grid}>
          <div style={s.statCard}>
            <div style={s.statNum}>{stats.total}</div>
            <div style={s.statLabel}>Total Tasks</div>
          </div>
          {Object.entries(stats.byStatus || {}).map(([status, count]) => (
            <div key={status} style={{ ...s.statCard, borderTop: `3px solid ${STATUS_COLORS[status] || '#64748b'}` }}>
              <div style={s.statNum}>{count}</div>
              <div style={s.statLabel}>{status.replace('_', ' ')}</div>
            </div>
          ))}
        </div>
      )}

      {adminStats && (
        <div style={s.section}>
          <div style={s.sectionTitle}>
            System Overview (Admin)
            <Link to="/admin" style={s.viewAll}>View Admin Panel</Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <div style={{ color: '#64748b', fontSize: '0.82rem', marginBottom: '0.5rem' }}>USERS BY ROLE</div>
              {Object.entries(adminStats.usersByRole || {}).map(([role, count]) => (
                <div key={role} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.9rem' }}>
                  <span>{role}</span><strong>{count}</strong>
                </div>
              ))}
            </div>
            <div>
              <div style={{ color: '#64748b', fontSize: '0.82rem', marginBottom: '0.5rem' }}>TOTAL USERS</div>
              <div style={{ fontSize: '2rem', fontWeight: 700 }}>{adminStats.totalUsers}</div>
            </div>
          </div>
        </div>
      )}

      <div style={s.section}>
        <div style={s.sectionTitle}>
          Recent Tasks
          <Link to="/tasks" style={s.viewAll}>View All</Link>
        </div>
        {recentTasks.length === 0 ? (
          <div style={s.emptyState}>No tasks yet. <Link to="/tasks" style={{ color: '#3b82f6' }}>Create your first task</Link></div>
        ) : (
          recentTasks.map((task) => (
            <div key={task.id} style={s.taskRow}>
              <div>
                <div style={{ fontWeight: 500, fontSize: '0.9rem', color: '#1e293b' }}>{task.title}</div>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '2px' }}>
                  {new Date(task.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <span style={s.badge(PRIORITY_COLORS[task.priority] || '#64748b')}>{task.priority}</span>
                <span style={s.badge(STATUS_COLORS[task.status] || '#64748b')}>{task.status.replace('_', ' ')}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
