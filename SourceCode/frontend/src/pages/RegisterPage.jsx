import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Alert, Button, TextField, Typography } from '@mui/material';
import { AuthShell } from './LoginPage';
import { useAuth } from '../auth/AuthContext';

/*
 * KAYIT OL: sadece MÜŞTERİ hesabı açılır (tek şirket olduğu için şirket kaydı yok).
 * Firebase hesabı oluşturulur, sonra ad soyad backend'e kaydedilir (PUT /api/me).
 */
function firebaseError(code) {
  if (code === 'auth/email-already-in-use') return 'An account with this email already exists.';
  if (code === 'auth/weak-password') return 'Password must be at least 6 characters.';
  if (code === 'auth/invalid-email') return 'Enter a valid email.';
  return 'Something went wrong during registration.';
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (form.fullName.trim().length < 2) {
      setError('Enter your full name.');
      return;
    }
    setBusy(true);
    try {
      await register(form.fullName.trim(), form.email.trim(), form.password);
      navigate('/account', { replace: true });
    } catch (err) {
      setError(firebaseError(err?.code));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <Typography variant="h2" component="h1" sx={{ mb: 1 }}>Create a customer account</Typography>
      <Typography sx={{ color: 'text.secondary', fontSize: 14, mb: 2 }}>
        Create an account to place orders, book appointments, make offers and ask questions.
      </Typography>
      <form onSubmit={handleSubmit} className="form-stack">
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Full name" required value={form.fullName} onChange={update('fullName')} autoComplete="name" />
        <TextField label="Email" type="email" required value={form.email} onChange={update('email')} autoComplete="email" />
        <TextField label="Password" type="password" required value={form.password} onChange={update('password')}
          helperText="At least 6 characters" autoComplete="new-password" />
        <Button type="submit" variant="contained" disabled={busy} sx={{ alignSelf: 'flex-start' }}>
          {busy ? 'Creating...' : 'Create account'}
        </Button>
      </form>
      <Typography sx={{ mt: 3, fontSize: 14, color: 'text.secondary' }}>
        Already have an account?{' '}
        <RouterLink to="/login" className="accent-link">Sign in</RouterLink>
      </Typography>
    </AuthShell>
  );
}
