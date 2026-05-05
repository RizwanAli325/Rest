import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { tokens, s, cx } from '../utils/styles';

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [focused, setFocused] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    const result = await login(form.email, form.password);
    if (result.success) { toast.success('Welcome back!'); navigate('/'); }
    else setError(result.message);
  };

  const inp = (field) => ({
    ...s.formControl,
    borderColor: focused === field ? tokens.navy : tokens.gray300,
    boxShadow: focused === field ? `0 0 0 3px rgba(30,58,95,0.1)` : 'none',
  });

  return (
    <div style={{ ...s.pageNarrow, animation: 'fadeIn 0.4s ease both' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ color: tokens.navy, fontSize: '2rem' }}>Welcome Back</h1>
        <p style={{ color: tokens.gray500, marginTop: '0.4rem' }}>Sign in to manage your reservations</p>
      </div>

      <div style={s.card}>
        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{ background: '#FFE3E3', color: tokens.red, padding: '0.7rem 1rem', borderRadius: 8, marginBottom: '1rem', fontSize: '0.9rem' }}>
              {error}
            </div>
          )}
          <div style={s.formGroup}>
            <label style={s.formLabel}>Email</label>
            <input style={inp('email')} type="email" placeholder="you@example.com"
              value={form.email}
              onFocus={() => setFocused('email')} onBlur={() => setFocused(null)}
              onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div style={s.formGroup}>
            <label style={s.formLabel}>Password</label>
            <input style={inp('password')} type="password" placeholder="••••••••"
              value={form.password}
              onFocus={() => setFocused('password')} onBlur={() => setFocused(null)}
              onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button style={cx(s.btn, s.btnPrimary, s.btnFull, loading && s.btnDisabled, { marginTop: '0.5rem' })}
            type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div style={s.divider} />
        <p style={{ textAlign: 'center', fontSize: '0.88rem', color: tokens.gray500 }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: tokens.navy, fontWeight: 600 }}>Register</Link>
        </p>
      </div>
    </div>
  );
}
