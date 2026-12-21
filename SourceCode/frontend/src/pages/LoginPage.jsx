import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Paper, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import PhotoBox from '../components/PhotoBox';
import { useAuth } from '../auth/AuthContext';
import { errorMessage } from '../api';
import { colors } from '../theme';

/*
 * GİRİŞ YAP sayfası. İki sekme: Müşteri ve Şirket.
 * Şirket sekmesinde KAYIT OL yok: tek şirket hesabı Firebase panelinden açıldı.
 * Rolü backend söyler; şirket sekmesinden müşteri hesabıyla girilirse hata gösterilir ve oturum kapatılır.
 */
export function AuthShell({ children }) {
  // Giriş ve Kayıt sayfalarının ortak iki sütunlu düzeni (Figma: solda görsel kart, sağda form)
  return (
    <div className="two-col">
      <Paper sx={{ p: 3, display: { xs: 'none', md: 'block' } }}>
        <Typography sx={{ color: 'primary.main', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em' }}>MRC / MEMBER AREA</Typography>
        <Typography sx={{ fontSize: 34, fontWeight: 800, lineHeight: 1.15, my: 2 }}>Your design journey starts here.</Typography>
        <PhotoBox src="/images/giris.jpg" alt="MRC Mobilya logo" sx={{ height: 260, backgroundColor: '#000', '& .photo-layer': { backgroundSize: 'contain', backgroundRepeat: 'no-repeat' } }} />
      </Paper>
      <Paper sx={{ p: 3 }}>{children}</Paper>
    </div>
  );
}

export default function LoginPage() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState('CUSTOMER');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const me = await login(email.trim(), password);
      if (tab === 'COMPANY' && me.role !== 'COMPANY') {
        await logout();
        setError('This is not a company account.');
        return;
      }
      // Şirket paneline ya da kullanıcının geldiği sayfaya yönlendir
      const back = location.state?.from;
      navigate(me.role === 'COMPANY' ? '/company' : back || '/account', { replace: true });
    } catch (err) {
      if (err?.code?.startsWith('auth/')) {
        // Firebase hatası: e-posta / şifre yanlış ya da çok fazla deneme
        setError(err.code === 'auth/too-many-requests'
          ? 'Too many attempts. Please wait a moment and try again.'
          : 'Incorrect email or password.');
      } else {
        // Firebase girişi başarılı ama backend'den cevap alınamadı
        await logout();
        setError(errorMessage(err));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <Typography variant="h2" component="h1" sx={{ mb: 2 }}>Sign In</Typography>

      <ToggleButtonGroup
        exclusive
        value={tab}
        onChange={(_, v) => v && setTab(v)}
        sx={{ mb: 2, gap: 1, '& .MuiToggleButton-root': { border: `1px solid ${colors.cardBorder} !important`, borderRadius: '10px !important', px: 2, fontWeight: 700 }, '& .Mui-selected': { bgcolor: 'primary.main !important', color: `${colors.bg} !important` } }}
      >
        <ToggleButton value="CUSTOMER">Customer</ToggleButton>
        <ToggleButton value="COMPANY">Company</ToggleButton>
      </ToggleButtonGroup>

      <Typography sx={{ color: 'text.secondary', fontSize: 14, mb: 2 }}>
        {tab === 'COMPANY'
          ? 'Only the authorized company account can sign in here.'
          : 'Sign in for your orders, appointments, offers and questions.'}
      </Typography>

      <form onSubmit={handleSubmit} className="form-stack">
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <TextField label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        <Button type="submit" variant="contained" disabled={busy} sx={{ alignSelf: 'flex-start' }}>
          {busy ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>

      {tab === 'CUSTOMER' && (
        <Typography sx={{ mt: 3, fontSize: 14, color: 'text.secondary' }}>
          Don't have an account?{' '}
          <RouterLink to="/register" className="accent-link">Register</RouterLink>
        </Typography>
      )}
    </AuthShell>
  );
}
