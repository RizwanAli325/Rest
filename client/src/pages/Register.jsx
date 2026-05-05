import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { tokens, s, cx } from '../utils/styles';

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [focused, setFocused] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    const result = await register(form.name, form.email, form.password);
    if (result.success) { toast.success('Account created! Welcome aboard.'); navigate('/'); }
    else setError(result.message);
  };

  const inp = (field) => ({
    ...s.formControl,
    borderColor: focused === field ? tokens.navy : tokens.gray300,
    boxShadow: focused === field ? `0 0 0 3px rgba(30,58,95,0.1)` : 'none',
  });
  const f = (name) => ({ onFocus: () => setFocused(name), onBlur: () => setFocused(null) });

  return (
    <div style={{ ...s.pageNarrow, animation: 'fadeIn 0.4s ease both' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ color: tokens.navy, fontSize: '2rem' }}>Create Account</h1>
        <p style={{ color: tokens.gray500, marginTop: '0.4rem' }}>Join us and start booking your tables</p>
      </div>

      <div style={s.card}>
        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{ background: '#FFE3E3', color: tokens.red, padding: '0.7rem 1rem', borderRadius: 8, marginBottom: '1rem', fontSize: '0.9rem' }}>
              {error}
            </div>
          )}
          <div style={s.formGroup}>
            <label style={s.formLabel}>Full Name</label>
            <input style={inp('name')} type="text" placeholder="John Smith"
              value={form.name} {...f('name')} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div style={s.formGroup}>
            <label style={s.formLabel}>Email</label>
            <input style={inp('email')} type="email" placeholder="you@example.com"
              value={form.email} {...f('email')} onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div style={s.formGroup}>
            <label style={s.formLabel}>Password</label>
            <input style={inp('password')} type="password" placeholder="Min 6 characters"
              value={form.password} {...f('password')} onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>
          <div style={s.formGroup}>
            <label style={s.formLabel}>Confirm Password</label>
            <input style={inp('confirm')} type="password" placeholder="Repeat password"
              value={form.confirm} {...f('confirm')} onChange={e => setForm({ ...form, confirm: e.target.value })} required />
          </div>
          <button style={cx(s.btn, s.btnPrimary, s.btnFull, loading && s.btnDisabled, { marginTop: '0.5rem' })}
            type="submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>
        <div style={s.divider} />
        <p style={{ textAlign: 'center', fontSize: '0.88rem', color: tokens.gray500 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: tokens.navy, fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}
