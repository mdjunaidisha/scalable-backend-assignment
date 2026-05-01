import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Alert from '../components/Alert';

const s = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', padding: '1rem' },
  card: { background: '#fff', borderRadius: '16px', padding: '2.5rem', width: '100%', maxWidth: '420px', boxShadow: '0 4px 24px rgba(0,0,0,.08)' },
  title: { fontSize: '1.75rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.25rem' },
  subtitle: { color: '#64748b', fontSize: '0.9rem', marginBottom: '1.75rem' },
  label: { fontSize: '0.85rem', fontWeight: 500, color: '#475569', display: 'block', marginBottom: '0.4rem' },
  input: { width: '100%', padding: '0.7rem 0.9rem', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.95rem', outline: 'none', marginBottom: '1rem' },
  select: { width: '100%', padding: '0.7rem 0.9rem', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.95rem', background: '#fff', marginBottom: '1rem' },
  btn: { width: '100%', padding: '0.8rem', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '1rem', cursor: 'pointer', marginTop: '0.5rem' },
  footer: { textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem', color: '#64748b' },
  hint: { fontSize: '0.78rem', color: '#94a3b8', marginTop: '-0.75rem', marginBottom: '1rem' },
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'USER' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors?.length) setError(errors[0].msg);
      else setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <h1 style={s.title}>Create account</h1>
        <p style={s.subtitle}>Start managing your tasks today</p>

        <Alert type="error" message={error} onClose={() => setError('')} />

        <form onSubmit={handleSubmit}>
          <label style={s.label}>Full Name</label>
          <input style={s.input} value={form.name} onChange={set('name')} required minLength={2} placeholder="John Doe" autoComplete="name" />

          <label style={s.label}>Email</label>
          <input style={s.input} type="email" value={form.email} onChange={set('email')} required placeholder="you@example.com" autoComplete="email" />

          <label style={s.label}>Password</label>
          <input style={s.input} type="password" value={form.password} onChange={set('password')} required placeholder="••••••••" autoComplete="new-password" />
          <p style={s.hint}>Min. 8 chars with uppercase, lowercase, number & special character</p>

          <label style={s.label}>Role</label>
          <select style={s.select} value={form.role} onChange={set('role')}>
            <option value="USER">User</option>
            <option value="ADMIN">Admin</option>
          </select>

          <button type="submit" style={s.btn} disabled={loading}>{loading ? 'Creating account...' : 'Create Account'}</button>
        </form>

        <p style={s.footer}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: 500 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
