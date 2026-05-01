import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const styles = {
  nav: { background: '#1e293b', color: '#fff', padding: '0 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '60px', boxShadow: '0 1px 4px rgba(0,0,0,.2)' },
  brand: { fontWeight: 700, fontSize: '1.1rem', color: '#fff', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' },
  links: { display: 'flex', alignItems: 'center', gap: '1rem' },
  link: { color: '#94a3b8', textDecoration: 'none', fontSize: '0.9rem', padding: '0.3rem 0.6rem', borderRadius: '6px', transition: 'all .2s' },
  activeLink: { color: '#fff', background: 'rgba(255,255,255,.1)' },
  badge: { background: '#3b82f6', color: '#fff', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '20px', fontWeight: 600 },
  logoutBtn: { background: '#ef4444', color: '#fff', border: 'none', padding: '0.35rem 0.9rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' },
  userInfo: { display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.85rem', color: '#94a3b8' },
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav style={styles.nav}>
      <Link to="/dashboard" style={styles.brand}>
        &#9634; Task Manager
      </Link>
      <div style={styles.links}>
        <Link to="/dashboard" style={{ ...styles.link, ...(isActive('/dashboard') ? styles.activeLink : {}) }}>
          Dashboard
        </Link>
        <Link to="/tasks" style={{ ...styles.link, ...(isActive('/tasks') ? styles.activeLink : {}) }}>
          Tasks
        </Link>
        {user.role === 'ADMIN' && (
          <Link to="/admin" style={{ ...styles.link, ...(isActive('/admin') ? styles.activeLink : {}) }}>
            Admin <span style={styles.badge}>ADMIN</span>
          </Link>
        )}
        <Link to="/profile" style={{ ...styles.link, ...(isActive('/profile') ? styles.activeLink : {}) }}>
          Profile
        </Link>
      </div>
      <div style={styles.userInfo}>
        <span>{user.name}</span>
        <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
      </div>
    </nav>
  );
}
