import React, { useEffect, useState, useCallback } from 'react';
import { tasksAPI } from '../services/api';
import Modal from '../components/Modal';
import TaskForm from '../components/TaskForm';
import Alert from '../components/Alert';

const PRIORITY_COLORS = { LOW: '#22c55e', MEDIUM: '#f59e0b', HIGH: '#f97316', URGENT: '#ef4444' };
const STATUS_COLORS = { PENDING: '#64748b', IN_PROGRESS: '#3b82f6', COMPLETED: '#22c55e', CANCELLED: '#ef4444' };

const s = {
  page: { padding: '2rem', maxWidth: '1100px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  title: { fontSize: '1.5rem', fontWeight: 700, color: '#1e293b' },
  addBtn: { background: '#3b82f6', color: '#fff', border: 'none', padding: '0.6rem 1.25rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' },
  filters: { display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' },
  select: { padding: '0.5rem 0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.85rem', background: '#fff', color: '#475569' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' },
  card: { background: '#fff', borderRadius: '12px', padding: '1.25rem', boxShadow: '0 1px 6px rgba(0,0,0,.07)', display: 'flex', flexDirection: 'column', gap: '0.75rem', border: '1px solid #f1f5f9' },
  cardTitle: { fontWeight: 600, color: '#1e293b', fontSize: '0.95rem' },
  cardDesc: { color: '#64748b', fontSize: '0.85rem', lineHeight: '1.5' },
  badges: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap' },
  badge: (color) => ({ background: color + '18', color, fontSize: '0.73rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px' }),
  cardActions: { display: 'flex', gap: '0.5rem', marginTop: 'auto' },
  editBtn: { flex: 1, padding: '0.45rem', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.82rem', color: '#475569', fontWeight: 500 },
  deleteBtn: { flex: 1, padding: '0.45rem', background: '#fee2e2', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.82rem', color: '#ef4444', fontWeight: 500 },
  pagination: { display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '2rem', alignItems: 'center' },
  pageBtn: (active) => ({ padding: '0.4rem 0.9rem', border: '1px solid ' + (active ? '#3b82f6' : '#e2e8f0'), borderRadius: '6px', cursor: 'pointer', background: active ? '#3b82f6' : '#fff', color: active ? '#fff' : '#475569', fontSize: '0.85rem' }),
  emptyState: { gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: '#94a3b8' },
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({ status: '', priority: '', page: 1, limit: 9 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
      const { data } = await tasksAPI.getAll(params);
      setTasks(data.data.tasks);
      setPagination(data.pagination);
    } catch {
      setAlert({ type: 'error', message: 'Failed to load tasks' });
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const handleCreate = async (formData) => {
    setLoading(true);
    try {
      await tasksAPI.create(formData);
      setIsModalOpen(false);
      setAlert({ type: 'success', message: 'Task created successfully!' });
      loadTasks();
    } catch (err) {
      const errors = err.response?.data?.errors;
      setAlert({ type: 'error', message: errors?.[0]?.msg || err.response?.data?.message || 'Failed to create task' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (formData) => {
    setLoading(true);
    try {
      await tasksAPI.update(editingTask.id, formData);
      setEditingTask(null);
      setAlert({ type: 'success', message: 'Task updated successfully!' });
      loadTasks();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Failed to update task' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    try {
      await tasksAPI.delete(id);
      setAlert({ type: 'success', message: 'Task deleted successfully!' });
      loadTasks();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Failed to delete task' });
    }
  };

  const setFilter = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value, page: 1 }));

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h1 style={s.title}>Tasks {pagination.total !== undefined && <span style={{ color: '#94a3b8', fontSize: '1rem' }}>({pagination.total})</span>}</h1>
        <button style={s.addBtn} onClick={() => setIsModalOpen(true)}>+ New Task</button>
      </div>

      <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />

      <div style={s.filters}>
        <select style={s.select} value={filters.status} onChange={setFilter('status')}>
          <option value="">All Statuses</option>
          {['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map((s) => (
            <option key={s} value={s}>{s.replace('_', ' ')}</option>
          ))}
        </select>
        <select style={s.select} value={filters.priority} onChange={setFilter('priority')}>
          <option value="">All Priorities</option>
          {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select style={s.select} value={filters.limit} onChange={setFilter('limit')}>
          <option value={9}>9 per page</option>
          <option value={18}>18 per page</option>
        </select>
      </div>

      <div style={s.grid}>
        {tasks.length === 0 && !loading ? (
          <div style={s.emptyState}>No tasks found. Create your first task!</div>
        ) : (
          tasks.map((task) => (
            <div key={task.id} style={s.card}>
              <div style={s.cardTitle}>{task.title}</div>
              {task.description && <div style={s.cardDesc}>{task.description.slice(0, 100)}{task.description.length > 100 ? '...' : ''}</div>}
              <div style={s.badges}>
                <span style={s.badge(STATUS_COLORS[task.status] || '#64748b')}>{task.status.replace('_', ' ')}</span>
                <span style={s.badge(PRIORITY_COLORS[task.priority] || '#64748b')}>{task.priority}</span>
                {task.dueDate && <span style={s.badge('#8b5cf6')}>Due: {new Date(task.dueDate).toLocaleDateString()}</span>}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                By {task.user?.name} · {new Date(task.createdAt).toLocaleDateString()}
              </div>
              <div style={s.cardActions}>
                <button style={s.editBtn} onClick={() => setEditingTask(task)}>Edit</button>
                <button style={s.deleteBtn} onClick={() => handleDelete(task.id)}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div style={s.pagination}>
          <button style={s.pageBtn(false)} disabled={!pagination.hasPrev} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>Previous</button>
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Page {pagination.page} of {pagination.totalPages}</span>
          <button style={s.pageBtn(false)} disabled={!pagination.hasNext} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>Next</button>
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Task">
        <TaskForm onSubmit={handleCreate} onCancel={() => setIsModalOpen(false)} loading={loading} />
      </Modal>

      <Modal isOpen={!!editingTask} onClose={() => setEditingTask(null)} title="Edit Task">
        {editingTask && (
          <TaskForm initialData={editingTask} onSubmit={handleUpdate} onCancel={() => setEditingTask(null)} loading={loading} />
        )}
      </Modal>
    </div>
  );
}
