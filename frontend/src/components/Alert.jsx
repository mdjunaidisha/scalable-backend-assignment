import React from 'react';

const styles = {
  base: { padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem', display: 'flex', alignItems: 'flex-start', gap: '0.5rem' },
  success: { background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0' },
  error: { background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca' },
  warning: { background: '#fef9c3', color: '#854d0e', border: '1px solid #fef08a' },
  info: { background: '#dbeafe', color: '#1e40af', border: '1px solid #bfdbfe' },
};

export default function Alert({ type = 'info', message, onClose }) {
  if (!message) return null;
  return (
    <div style={{ ...styles.base, ...styles[type] }}>
      <span style={{ flex: 1 }}>{message}</span>
      {onClose && <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', fontSize: '1rem', lineHeight: 1 }}>&times;</button>}
    </div>
  );
}
