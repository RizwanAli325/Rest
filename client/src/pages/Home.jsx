import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { tokens, s, cx } from '../utils/styles';

function generateSlots() {
  const slots = [];
  for (let h = 11; h <= 21; h++) {
    [0, 30].forEach(m => {
      if (h === 21 && m === 30) return;
      slots.push(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`);
    });
  }
  return slots;
}
function formatSlot(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2,'0')} ${h >= 12 ? 'PM' : 'AM'}`;
}
function isSlotPast(date, time) {
  const today = new Date().toISOString().split('T')[0];
  if (date > today) return false;
  if (date < today) return true;
  return new Date(`${date}T${time}:00`) <= new Date();
}

const STATUS_BG   = { available: '#D3F9D8', booked: '#FFE3E3', too_small: tokens.gray100 };
const STATUS_COLOR= { available: tokens.green, booked: tokens.red, too_small: tokens.gray700 };
const STATUS_LABEL= { available: 'Available', booked: 'Booked', too_small: 'Too Small' };

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('12:00');
  const [partySize, setPartySize] = useState(2);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [selected, setSelected] = useState(null);
  const [searched, setSearched] = useState(false);
  const [hovered, setHovered] = useState(null);
  const slots = generateSlots();

  const checkAvailability = async () => {
    setLoading(true); setSelected(null);
    try {
      const { data } = await api.get('/tables/available', { params: { date, time, partySize } });
      setTables(data.data); setSearched(true);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to load tables'); }
    finally { setLoading(false); }
  };

  const confirmBooking = async () => {
    if (!user) { navigate('/login'); return; }
    setBooking(true);
    try {
      const { data } = await api.post('/reservations', { tableId: selected._id, date, timeSlot: time, partySize });
      toast.success(`Booking confirmed! ID: ${data.data.bookingId}`);
      setSelected(null); setSearched(false); setTables([]);
    } catch (err) { toast.error(err.response?.data?.message || 'Booking failed'); }
    finally { setBooking(false); }
  };

  // Styles
  const pageStyle = { ...s.page };
  const containerStyle = { ...s.container, maxWidth: 800 };

  const heroStyle = {
    textAlign: 'center', marginBottom: '2.5rem',
    animation: 'fadeIn 0.5s ease both',
  };

  const formCardStyle = {
    ...s.card,
    marginBottom: '1.5rem',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
    gap: '1rem',
  };

  const inputStyle = (focused) => ({
    ...s.formControl,
    borderColor: focused ? tokens.navy : tokens.gray300,
    boxShadow: focused ? `0 0 0 3px rgba(30,58,95,0.1)` : 'none',
  });

  const tableCardStyle = (t) => ({
    background: selected?._id === t._id ? tokens.navy : tokens.white,
    border: `2px solid ${selected?._id === t._id ? tokens.navy : hovered === t._id && t.status === 'available' ? tokens.navy : tokens.gray100}`,
    borderRadius: tokens.radius,
    padding: '1.1rem 1.25rem',
    cursor: t.status === 'available' ? 'pointer' : 'not-allowed',
    opacity: t.status !== 'available' ? 0.6 : 1,
    transition: 'all 0.18s',
    color: selected?._id === t._id ? '#fff' : tokens.gray900,
    transform: hovered === t._id && t.status === 'available' && selected?._id !== t._id ? 'translateY(-2px)' : 'none',
    boxShadow: hovered === t._id && t.status === 'available' ? s.shadowMd : s.shadowSm,
  });

  const [focusedField, setFocusedField] = useState(null);

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        {/* Hero */}
        <div style={heroStyle}>
          <h1 style={{ fontSize: 'clamp(1.8rem,5vw,2.8rem)', color: tokens.navy, marginBottom: '0.5rem' }}>
            Reserve Your Table
          </h1>
          <p style={{ color: tokens.gray500, fontSize: '1.05rem' }}>
            Fine dining, unforgettable moments — book your spot in seconds.
          </p>
        </div>

        {/* Booking Form */}
        <div style={formCardStyle}>
          <div style={s.formGroup}>
            <label style={s.formLabel}>Date</label>
            <input
              style={inputStyle(focusedField === 'date')}
              type="date" min={today} value={date}
              onFocus={() => setFocusedField('date')}
              onBlur={() => setFocusedField(null)}
              onChange={e => setDate(e.target.value)}
            />
          </div>

          <div style={s.formGroup}>
            <label style={s.formLabel}>Time Slot</label>
            <select
              style={inputStyle(focusedField === 'time')}
              value={time}
              onFocus={() => setFocusedField('time')}
              onBlur={() => setFocusedField(null)}
              onChange={e => setTime(e.target.value)}
            >
              {slots.map(sl => (
                <option key={sl} value={sl} disabled={isSlotPast(date, sl)}>
                  {formatSlot(sl)} ({sl}){isSlotPast(date, sl) ? ' – past' : ''}
                </option>
              ))}
            </select>
          </div>

          <div style={s.formGroup}>
            <label style={s.formLabel}>Party Size</label>
            <select
              style={inputStyle(focusedField === 'party')}
              value={partySize}
              onFocus={() => setFocusedField('party')}
              onBlur={() => setFocusedField(null)}
              onChange={e => setPartySize(Number(e.target.value))}
            >
              {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n}{n===6?' (max)':''}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              style={cx(s.btn, s.btnPrimary, s.btnFull, loading && s.btnDisabled)}
              onClick={checkAvailability} disabled={loading}
            >
              {loading ? 'Checking…' : 'Check Availability'}
            </button>
          </div>
        </div>

        {/* Tables Grid */}
        {searched && (
          <div style={{ animation: 'fadeIn 0.3s ease both' }}>
            <h2 style={{ fontSize: '1.1rem', color: tokens.navy, marginBottom: '1rem', fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
              Tables for {date} at {formatSlot(time)}
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '1rem' }}>
              {tables.map(t => (
                <div
                  key={t._id}
                  style={tableCardStyle(t)}
                  onClick={() => t.status === 'available' && setSelected(selected?._id === t._id ? null : t)}
                  onMouseEnter={() => setHovered(t._id)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: '1.15rem' }}>{t.name}</div>
                      <div style={{ fontSize: '0.82rem', opacity: 0.75, marginTop: 2 }}>Seats up to {t.capacity}</div>
                      {t.description && <div style={{ fontSize: '0.78rem', marginTop: 4, opacity: 0.65 }}>{t.description}</div>}
                    </div>
                    <span style={{
                      fontSize: '0.68rem', fontWeight: 700, padding: '3px 8px', borderRadius: 6,
                      background: selected?._id === t._id ? 'rgba(255,255,255,0.2)' : STATUS_BG[t.status],
                      color: selected?._id === t._id ? '#fff' : STATUS_COLOR[t.status],
                    }}>
                      {STATUS_LABEL[t.status]}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Confirm bar */}
            {selected && (
              <div style={{
                ...s.card, marginTop: '1.5rem',
                background: tokens.navy, color: '#fff',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                flexWrap: 'wrap', gap: '1rem',
                animation: 'fadeIn 0.25s ease both',
              }}>
                <div>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.1rem', marginBottom: 4 }}>
                    {selected.name} · {selected.capacity} seats
                  </div>
                  <div style={{ fontSize: '0.88rem', opacity: 0.75 }}>
                    {date} · {formatSlot(time)} · Party of {partySize}
                  </div>
                </div>
                <button
                  style={cx(s.btn, s.btnGold, booking && s.btnDisabled, { minWidth: 160 })}
                  onClick={confirmBooking} disabled={booking}
                >
                  {booking ? 'Confirming…' : user ? 'Confirm Booking' : 'Login to Book'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
