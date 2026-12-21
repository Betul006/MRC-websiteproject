import { useState } from 'react';
import { Alert, Button, Link, Paper, TextField, Typography } from '@mui/material';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import PageHeader from '../components/PageHeader';
import api, { formError } from '../api';
import { colors } from '../theme';

/*
 * İLETİŞİM (Figma: "Bir kahve içelim.")
 * Sol: şirketin iletişim bilgileri ve harita kutusu.
 * Sağ: "Write to us" formu -> POST /api/contact (giriş yapmadan da gönderilebilir).
 * Gelen mesajlar Şirket Paneli > Messages & Questions > Contact messages bölümünde görünür ve cevaplanır.
 */
const emptyForm = { fullName: '', email: '', message: '' };

function InfoRow({ label, children }) {
  return (
    <div className="info-row">
      <Typography sx={{ color: 'primary.main', fontSize: 11, fontWeight: 700 }}>{label}</Typography>
      <Typography sx={{ fontSize: 17, mt: 0.25 }}>{children}</Typography>
    </div>
  );
}

export default function ContactPage() {
  const [form, setForm] = useState(emptyForm);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState({ type: '', text: '' });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    setResult({ type: '', text: '' });
    try {
      await api.post('/contact', form);
      setResult({ type: 'success', text: 'Thank you! Your message was sent. We will get back to you soon.' });
      setForm(emptyForm);
    } catch (err) {
      setResult({ type: 'error', text: formError(err) });
    } finally {
      setSending(false);
    }
  }

  const linkSx = { color: 'text.primary', textDecorationColor: colors.cardBorder };

  return (
    <>
      <PageHeader crumb="ISTANBUL / CONTACT" title="Let's have a coffee." subtitle="Contact us to evaluate your project together." />

      <div className="two-col page-end">
        <Paper sx={{ p: 3 }}>
          <InfoRow label="Email"><Link href="mailto:info@mrcfuar.com" sx={linkSx}>info@mrcfuar.com</Link></InfoRow>
          <InfoRow label="Phone"><Link href="tel:+905412998895" sx={linkSx}>+90 541 299 88 95</Link></InfoRow>
          <InfoRow label="Instagram">
            <Link href="https://www.instagram.com/mrcfuar.mobilya/" target="_blank" rel="noopener noreferrer" sx={linkSx}>@mrcfuar.mobilya</Link>
          </InfoRow>

          {/* Harita kutusu: butona basınca Google Haritalar yeni sekmede açılır */}
          <div className="map-box">
            <Typography sx={{ color: '#8fb8f0', fontSize: 20, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
              <PlaceOutlinedIcon /> Istanbul, Türkiye
            </Typography>
            <Button
              href="https://www.google.com/maps/search/?api=1&query=Istanbul"
              target="_blank" rel="noopener noreferrer"
              sx={{ mt: 2, bgcolor: colors.bg, color: colors.text, '&:hover': { bgcolor: colors.card } }}
            >
              Open in map
            </Button>
          </div>
        </Paper>

        <Paper component="form" onSubmit={handleSubmit} sx={{ p: 3, display: 'grid', gap: 2 }}>
          <Typography variant="h3" component="h2">Write to us</Typography>
          <TextField label="Full name" name="fullName" value={form.fullName} onChange={handleChange} required inputProps={{ maxLength: 100 }} />
          <TextField label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
          <TextField label="Your message" name="message" value={form.message} onChange={handleChange} required multiline minRows={3} inputProps={{ maxLength: 2000 }} />
          {result.text && <Alert severity={result.type}>{result.text}</Alert>}
          <div>
            <Button type="submit" variant="contained" disabled={sending}>{sending ? 'Sending...' : 'Send message'}</Button>
          </div>
        </Paper>
      </div>
    </>
  );
}
