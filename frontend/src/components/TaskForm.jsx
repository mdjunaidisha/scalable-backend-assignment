import React, { useState } from 'react';

const s = {
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  label: { fontSize: '0.85rem', fontWeight: 500, color: '#475569', marginBottom: '0.25rem', display: 'block' },
  input: { width: '100%', padding: '0.6rem 0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem', outline: 'none', transition: 'border .2s' },
  select: { width: '100%', padding: '0.6rem 0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem', background: '#fff' },
  textarea: { width: '100%', padding: '0.6rem 0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem', minHeight: '80px', resize: 'vertical', fontFamily: 'inherit' },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  btn: { background: '#3b82f6', color: '#fff', border: 'none', padding: '0.7rem 1.5rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.95rem' },
  cancelBtn: { background: '#f1f5f9', color: '#475569', border: 'none', padding: '0.7rem 1.5rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 500, fontSize: '0.95rem' },
  actions: { display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' },
};

const STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

export default function TaskForm({ initialData = {}, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    title: initialData.title || '',
    description: initialData.description || '',
    status: initialData.status || 'PENDING',
    priority: initialData.priority || 'MEDIUM',
    dueDate: initialData.dueDate ? initialData.dueDate.slice(0, 10) : '',
  });

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...form };
    if (!payload.dueDate) delete payload.dueDate;
    if (!payload.description) delete payload.description;
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} style={s.form}>
      <div>
        <label style={s.label}>Title *</label>
        <input style={s.input} value={form.title} onChange={set('title')} required minLength={3} maxLength={200} placeholder="Task title" />
      </div>
      <div>
        <label style={s.label}>Description</label>
        <textarea style={s.textarea} value={form.description} onChange={set('description')} placeholder="Optional description" maxLength={1000} />
      </div>
      <div style={s.row}>
        <div>
          <label style={s.label}>Status</label>
          <select style={s.select} value={form.status} onChange={set('status')}>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
        </div>
        <div>
          <label style={s.label}>Priority</label>
          <select style={s.select} value={form.priority} onChange={set('priority')}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label style={s.label}>Due Date</label>
        <input type="date" style={s.input} value={form.dueDate} onChange={set('dueDate')} />
      </div>
      <div style={s.actions}>
        <button type="button" style={s.cancelBtn} onClick={onCancel}>Cancel</button>
        <button type="submit" style={s.btn} disabled={loading}>{loading ? 'Saving...' : 'Save Task'}</button>
      </div>
    </form>
  );
}
