import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { tokens, s, cx } from '../utils/styles';

const emptyForm = { name: '', capacity: 2, description: '' };

export default function AdminTables() {
  const [tables, setTables]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [form, setForm]         = useState(emptyForm);
  const [editing, setEditing]   = useState(null);
  const [saving, setSaving]     = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [focused, setFocused]   = useState(null);

  const fetchTables = async () => {
    setLoading(true);
    try { const { data } = await api.get('/tables'); setTables(data.data); }
    catch { toast.error('Failed to load tables'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchTables(); }, []);

  const openAdd  = () => { setForm(emptyForm); setEditing(null); setShowForm(true); };
  const openEdit = (t) => { setForm({ name: t.name, capacity: t.capacity, description: t.description || '' }); setEditing(t._id); setShowForm(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      editing ? await api.put(`/tables/${editing}`, form) : await api.post('/tables', form);
      toast.success(editing ? 'Table updated' : 'Table created');
      setShowForm(false); fetchTables();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this table?')) return;
    try { await api.delete(`/tables/${id}`); toast.success('Table deactivated'); fetchTables(); }
    catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  const inp = (field) => ({
    ...s.formControl,
    borderColor: focused === field ? tokens.navy : tokens.gray300,
    boxShadow: focused === field ? `0 0 0 3px rgba(30,58,95,0.1)` : 'none',
  });
  const f = (name) => ({ onFocus: () => setFocused(name), onBlur: () => setFocused(null) });

  return (
    <div style={s.page}>
      <div style={s.container}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h1 style={{ color: tokens.navy, fontSize: '1.9rem' }}>Table Management</h1>
          <button style={cx(s.btn, s.btnPrimary)} onClick={openAdd}>+ Add Table</button>
        </div>

        {showForm && (
          <div style={{ ...s.card, marginBottom: '1.5rem', borderLeft: `4px solid ${tokens.navy}`, animation: 'fadeIn 0.25s ease both' }}>
            <h3 style={{ color: tokens.navy, marginBottom: '1rem', fontFamily: "'DM Sans',sans-serif", fontWeight: 600 }}>
              {editing ? 'Edit Table' : 'New Table'}
            </h3>
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                <div style={s.formGroup}>
                  <label style={s.formLabel}>Table Name</label>
                  <input style={inp('name')} placeholder="T6" value={form.name} {...f('name')}
                    onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div style={s.formGroup}>
                  <label style={s.formLabel}>Capacity</label>
                  <input style={inp('capacity')} type="number" min={1} max={20} value={form.capacity} {...f('capacity')}
                    onChange={e => setForm({ ...form, capacity: parseInt(e.target.value) })} required />
                </div>
              </div>
              <div style={s.formGroup}>
                <label style={s.formLabel}>Description (optional)</label>
                <input style={inp('desc')} placeholder="e.g. Window seat, near fireplace…" value={form.description} {...f('desc')}
                  onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button style={cx(s.btn, s.btnPrimary, saving && s.btnDisabled)} type="submit" disabled={saving}>
                  {saving ? 'Saving…' : 'Save Table'}
                </button>
                <button style={cx(s.btn, s.btnOutline)} type="button" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div style={s.spinnerCenter}><div style={s.spinner} /></div>
        ) : (
          <div style={{ ...s.card, padding: 0, overflow: 'hidden' }}>
            <div style={s.tableWrap}>
              <table style={s.table}>
                <thead>
                  <tr>
                    {['Name','Capacity','Description','Status','Actions'].map(h => (
                      <th key={h} style={s.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tables.length === 0 ? (
                    <tr><td colSpan={5} style={{ ...s.td, textAlign: 'center', color: tokens.gray500, padding: '2rem' }}>No tables found</td></tr>
                  ) : tables.map(t => (
                    <tr key={t._id}>
                      <td style={s.td}>
                        <strong style={{ fontFamily: "'Playfair Display', serif" }}>{t.name}</strong>
                      </td>
                      <td style={s.td}>{t.capacity} seats</td>
                      <td style={{ ...s.td, color: tokens.gray500, fontSize: '0.85rem' }}>{t.description || '—'}</td>
                      <td style={s.td}>
                        <span style={{ ...s.badge, ...(t.isActive ? s.badgeGreen : s.badgeGray) }}>
                          {t.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={s.td}>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button style={cx(s.btn, s.btnOutline, s.btnSm)} onClick={() => openEdit(t)}>Edit</button>
                          {t.isActive && (
                            <button style={cx(s.btn, s.btnDanger, s.btnSm)} onClick={() => handleDelete(t._id)}>Deactivate</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
