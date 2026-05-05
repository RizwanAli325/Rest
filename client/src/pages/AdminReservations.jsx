import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { tokens, s, cx } from '../utils/styles';

function formatSlot(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2,'0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

const LIMIT = 10;

export default function AdminReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [filter, setFilter]             = useState('');
  const [page, setPage]                 = useState(1);
  const [total, setTotal]               = useState(0);
  const [cancelling, setCancelling]     = useState(null);

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (filter) params.status = filter;
      const { data } = await api.get('/reservations', { params });
      setReservations(data.data); setTotal(data.total);
    } catch { toast.error('Failed to load reservations'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchReservations(); }, [page, filter]);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    setCancelling(id);
    try { await api.put(`/reservations/${id}/cancel`); toast.success('Reservation cancelled'); fetchReservations(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setCancelling(null); }
  };

  const pages = Math.ceil(total / LIMIT);

  const filterBtnStyle = (val) => ({
    ...s.btn, ...s.btnSm,
    background: filter === val ? tokens.navy : tokens.white,
    color: filter === val ? '#fff' : tokens.gray700,
    border: `1.5px solid ${tokens.gray300}`,
  });

  const pageBtnStyle = (disabled) => ({
    ...s.btn, ...s.btnSm,
    background: 'transparent',
    border: `1.5px solid ${tokens.navy}`,
    color: tokens.navy,
    ...(disabled ? s.btnDisabled : {}),
  });

  return (
    <div style={s.page}>
      <div style={s.container}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ color: tokens.navy, fontSize: '1.9rem' }}>All Reservations</h1>
            <p style={{ color: tokens.gray500, fontSize: '0.9rem', marginTop: 2 }}>{total} total records</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {[['', 'All'], ['confirmed', 'Confirmed'], ['cancelled', 'Cancelled']].map(([val, label]) => (
              <button key={val} style={filterBtnStyle(val)} onClick={() => { setFilter(val); setPage(1); }}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={s.spinnerCenter}><div style={s.spinner} /></div>
        ) : (
          <>
            <div style={{ ...s.card, padding: 0, overflow: 'hidden' }}>
              <div style={s.tableWrap}>
                <table style={s.table}>
                  <thead>
                    <tr>
                      {['Booking ID','Customer','Table','Date & Time','Party','Status','Action'].map(h => (
                        <th key={h} style={s.th}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.length === 0 ? (
                      <tr><td colSpan={7} style={{ ...s.td, textAlign: 'center', color: tokens.gray500, padding: '2rem' }}>No reservations found</td></tr>
                    ) : reservations.map(r => (
                      <tr key={r._id}>
                        <td style={s.td}>
                          <code style={{ background: tokens.gray100, padding: '2px 7px', borderRadius: 4, fontSize: '0.8rem' }}>{r.bookingId}</code>
                        </td>
                        <td style={s.td}>
                          <div style={{ fontWeight: 500 }}>{r.userId?.name}</div>
                          <div style={{ fontSize: '0.78rem', color: tokens.gray500 }}>{r.userId?.email}</div>
                        </td>
                        <td style={s.td}>
                          {r.tableId?.name}{' '}
                          <span style={{ color: tokens.gray500, fontSize: '0.82rem' }}>({r.tableId?.capacity} seats)</span>
                        </td>
                        <td style={s.td}>
                          <div>{r.date}</div>
                          <div style={{ color: tokens.gray500, fontSize: '0.82rem' }}>{formatSlot(r.timeSlot)}</div>
                        </td>
                        <td style={s.td}>{r.partySize}</td>
                        <td style={s.td}>
                          <span style={{ ...s.badge, ...(r.status === 'confirmed' ? s.badgeGreen : s.badgeGray) }}>
                            {r.status}
                          </span>
                        </td>
                        <td style={s.td}>
                          {r.status === 'confirmed' && (
                            <button style={cx(s.btn, s.btnDanger, s.btnSm, cancelling === r._id && s.btnDisabled)}
                              onClick={() => handleCancel(r._id)} disabled={cancelling === r._id}>
                              {cancelling === r._id ? '…' : 'Cancel'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            {pages > 1 && (
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '1.25rem', alignItems: 'center' }}>
                <button style={pageBtnStyle(page === 1)} onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}>← Prev</button>
                <span style={{ padding: '0.4rem 0.8rem', fontSize: '0.88rem', color: tokens.gray500 }}>Page {page} of {pages}</span>
                <button style={pageBtnStyle(page === pages)} onClick={() => setPage(p => Math.min(pages, p+1))} disabled={page === pages}>Next →</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
