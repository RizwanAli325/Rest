import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { tokens, s } from '../utils/styles';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(({ data }) => setStats(data.data))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  const statItems = stats ? [
    { label: "Today's Reservations", value: stats.todayReservations, icon: '📅' },
    { label: 'Upcoming Bookings',    value: stats.upcomingReservations, icon: '🔮' },
    { label: 'Total Reservations',   value: stats.totalReservations,    icon: '📊' },
    { label: 'Active Tables',        value: stats.activeTables,         icon: '🪑' },
    { label: 'Cancellation Rate',    value: `${stats.cancellationRate}%`, icon: '❌' },
  ] : [];

  const quickLink = (to, icon, title, desc) => {
    const [hov, setHov] = useState(false);
    return (
      <Link to={to} key={to}
        style={{
          ...s.card, display: 'block', textDecoration: 'none',
          boxShadow: hov ? s.shadowMd : s.shadowSm,
          transform: hov ? 'translateY(-2px)' : 'none',
          transition: 'all 0.18s',
          borderTop: hov ? `3px solid ${tokens.navy}` : `3px solid transparent`,
        }}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
      >
        <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{icon}</div>
        <h3 style={{ color: tokens.navy, marginBottom: '0.3rem', fontSize: '1.1rem' }}>{title}</h3>
        <p style={{ color: tokens.gray500, fontSize: '0.9rem' }}>{desc}</p>
      </Link>
    );
  };

  return (
    <div style={s.page}>
      <div style={s.container}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ color: tokens.navy, fontSize: '1.9rem' }}>Admin Dashboard</h1>
          <p style={{ color: tokens.gray500, marginTop: '0.3rem' }}>Overview of restaurant reservations</p>
        </div>

        {loading ? (
          <div style={s.spinnerCenter}><div style={s.spinner} /></div>
        ) : (
          <div style={{ animation: 'fadeIn 0.35s ease both' }}>
            {/* Stat grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
              {statItems.map(item => (
                <div key={item.label} style={s.statCard}>
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{item.icon}</div>
                  <div style={s.statValue}>{item.value}</div>
                  <div style={s.statLabel}>{item.label}</div>
                </div>
              ))}
            </div>

            {/* Quick links */}
            <h2 style={{ color: tokens.navy, fontSize: '1.1rem', fontFamily: "'DM Sans',sans-serif", fontWeight: 600, marginBottom: '1rem' }}>Quick Actions</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
              <QuickCard to="/admin/tables"       icon="🪑" title="Manage Tables"       desc="Add, edit, or deactivate tables" />
              <QuickCard to="/admin/reservations" icon="📋" title="All Reservations"    desc="View and manage all bookings"    />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QuickCard({ to, icon, title, desc }) {
  const [hov, setHov] = useState(false);
  return (
    <Link to={to}
      style={{
        ...s.card, display: 'block', textDecoration: 'none',
        boxShadow: hov ? s.shadowMd : s.shadowSm,
        transform: hov ? 'translateY(-2px)' : 'none',
        transition: 'all 0.18s',
        borderTop: `3px solid ${hov ? tokens.navy : 'transparent'}`,
      }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{icon}</div>
      <h3 style={{ color: tokens.navy, marginBottom: '0.3rem', fontSize: '1.1rem' }}>{title}</h3>
      <p style={{ color: tokens.gray500, fontSize: '0.9rem' }}>{desc}</p>
    </Link>
  );
}
