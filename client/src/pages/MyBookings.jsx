import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { tokens, s, cx } from '../utils/styles';

function formatSlot(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2,'0')} ${h >= 12 ? 'PM' : 'AM'}`;
}
const isPast = (date, time) => new Date(`${date}T${time}:00`) < new Date();

export default function MyBookings() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [cancelling, setCancelling] = useState(null);

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/reservations/my', { params: { status: filter } });
      setReservations(data.data);
    } catch { toast.error('Failed to load reservations'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchReservations(); }, [filter]);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    setCancelling(id);
    try {
      await api.put(`/reservations/${id}/cancel`);
      toast.success('Reservation cancelled');
      fetchReservations();
    } catch (err) { toast.error(err.response?.data?.message || 'Cancellation failed'); }
    finally { setCancelling(null); }
  };

  const filterBtn = (f) => ({
    ...s.btn, ...s.btnSm,
    background: filter === f ? tokens.navy : tokens.white,
    color: filter === f ? '#fff' : tokens.gray700,
    border: `1.5px solid ${tokens.gray300}`,
    textTransform: 'capitalize',
  });

  const badgeStyle = (status) => ({
    ...s.badge,
    ...(status === 'confirmed' ? s.badgeGreen : s.badgeGray),
  });

  return (
    <div style={s.page}>
      <div style={{ ...s.container, maxWidth: 820 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h1 style={{ color: tokens.navy, fontSize: '1.9rem' }}>My Reservations</h1>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['all', 'confirmed', 'cancelled'].map(f => (
              <button key={f} style={filterBtn(f)} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={s.spinnerCenter}><div style={s.spinner} /></div>
        ) : reservations.length === 0 ? (
          <div style={{ ...s.card, ...s.emptyState }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🍽</div>
            <p style={{ fontWeight: 600, color: tokens.gray700 }}>No reservations found</p>
            <p style={{ fontSize: '0.88rem', marginTop: 4 }}>Book a table from the home page to get started.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {reservations.map(r => (
              <div key={r._id} style={{
                ...s.card,
                borderLeft: `4px solid ${r.status === 'confirmed' ? tokens.green : tokens.gray300}`,
                animation: 'fadeIn 0.3s ease both',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                      <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: '1.1rem' }}>{r.tableId?.name}</span>
                      <span style={badgeStyle(r.status)}>{r.status}</span>
                      {isPast(r.date, r.timeSlot) && r.status === 'confirmed' && (
                        <span style={{ ...s.badge, ...s.badgeGold }}>Past</span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.9rem', color: tokens.gray700 }}>
                      📅 {r.date} · ⏰ {formatSlot(r.timeSlot)} · 👥 Party of {r.partySize}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: tokens.gray500, marginTop: '0.25rem' }}>
                      Booking ID:{' '}
                      <code style={{ background: tokens.gray100, padding: '1px 6px', borderRadius: 4 }}>{r.bookingId}</code>
                    </div>
                    {r.tableId?.description && (
                      <div style={{ fontSize: '0.8rem', color: tokens.gray500, marginTop: '0.2rem' }}>{r.tableId.description}</div>
                    )}
                  </div>
                  {r.status === 'confirmed' && !isPast(r.date, r.timeSlot) && (
                    <button
                      style={cx(s.btn, s.btnDanger, s.btnSm, cancelling === r._id && s.btnDisabled, { alignSelf: 'flex-start' })}
                      onClick={() => handleCancel(r._id)} disabled={cancelling === r._id}>
                      {cancelling === r._id ? 'Cancelling…' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
