import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import Alert from '../components/Alert';

const s = {
  page: { padding: '2rem', maxWidth: '600px', margin: '0 auto' },
  title: { fontSize: '1.5rem', fontWeight: 700, color: '#1e293b', marginBottom: '2rem' },
  card: { background: '#fff', borderRadius: '12px', padding: '1.75rem', boxShadow: '0 1px 6px rgba(0,0,0,.07)', marginBottom: '1.5rem' },
  cardTitle: { fontWeight: 600, color: '#1e293b', marginBottom: '1.25rem', fontSize: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' },
  label: { fontSize: '0.85rem', fontWeight: 500, color: '#475569', display: 'block', marginBottom: '0.4rem' },
  input: { width: '100%', padding: '0.65rem 0.85rem', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem', outline: 'none', marginBottom: '1rem' },
  btn: { background: '#3b82f6', color: '#fff', border: 'none', padding: '0.65rem 1.5rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' },
  metaGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' },
  metaItem: { background: '#f8fafc', padding: '0.75rem 1rem', borderRadius: '8px' },
  metaLabel: { fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '.05em' },
  metaValue: { fontWeight: 600, color: '#1e293b', marginTop: '0.25rem', fontSize: '0.9rem' },
  roleBadge: { display: 'inline-block', padding: '2px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 },
};

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [profileAlert, setProfileAlert] = useState({ type: '', message: '' });
  const [pwAlert, setPwAlert] = useState({ type: '', message: '' });
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPw, setLoadingPw] = useState(false);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoadingProfile(true);
    setProfileAlert({ type: '', message: '' });
    try {
      const { data } = await authAPI.updateProfile({ name });
      updateUser(data.data.user);
      setProfileAlert({ type: 'success', message: 'Profile updated successfully!' });
    } catch (err) {
      setProfileAlert({ type: 'error', message: err.response?.data?.message || 'Failed to update profile' });
    } finally {
      setLoadingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setLoadingPw(true);
    setPwAlert({ type: '', message: '' });
    try {
      await authAPI.changePassword(pwForm);
      setPwAlert({ type: 'success', message: 'Password changed successfully!' });
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwAlert({ type: 'error', message: err.response?.data?.message || 'Failed to change password' });
    } finally {
      setLoadingPw(false);
    }
  };

  return (
    <div style={s.page}>
      <h1 style={s.title}>Profile Settings</h1>

      <div style={s.card}>
        <div style={s.cardTitle}>Account Information</div>
        <div style={s.metaGrid}>
          <div style={s.metaItem}>
            <div style={s.metaLabel}>Email</div>
            <div style={s.metaValue}>{user?.email}</div>
          </div>
          <div style={s.metaItem}>
            <div style={s.metaLabel}>Role</div>
            <div style={s.metaValue}>
              <span style={{ ...s.roleBadge, background: user?.role === 'ADMIN' ? '#8b5cf620' : '#3b82f620', color: user?.role === 'ADMIN' ? '#8b5cf6' : '#3b82f6' }}>
                {user?.role}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div style={s.card}>
        <div style={s.cardTitle}>Update Name</div>
        <Alert type={profileAlert.type} message={profileAlert.message} onClose={() => setProfileAlert({ type: '', message: '' })} />
        <form onSubmit={handleProfileUpdate}>
          <label style={s.label}>Full Name</label>
          <input style={s.input} value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
          <button type="submit" style={s.btn} disabled={loadingProfile}>{loadingProfile ? 'Saving...' : 'Save Changes'}</button>
        </form>
      </div>

      <div style={s.card}>
        <div style={s.cardTitle}>Change Password</div>
        <Alert type={pwAlert.type} message={pwAlert.message} onClose={() => setPwAlert({ type: '', message: '' })} />
        <form onSubmit={handlePasswordChange}>
          <label style={s.label}>Current Password</label>
          <input style={s.input} type="password" value={pwForm.currentPassword} onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))} required />
          <label style={s.label}>New Password</label>
          <input style={s.input} type="password" value={pwForm.newPassword} onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))} required minLength={8} />
          <button type="submit" style={s.btn} disabled={loadingPw}>{loadingPw ? 'Changing...' : 'Change Password'}</button>
        </form>
      </div>
    </div>
  );
}
