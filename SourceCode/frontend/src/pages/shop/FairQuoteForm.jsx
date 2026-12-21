import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Alert, Button, InputAdornment, Paper, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import StatusChip from '../../components/StatusChip';
import { useAuth } from '../../auth/AuthContext';
import api, { formError } from '../../api';
import { formatPrice } from '../../utils/format';
import { toggleSx } from '../ShopPage';
import { colors } from '../../theme';

/*
 * MAĞAZA > FAIR STANDS sekmesi: fuar standı hazır ürün olarak satılmıyor, fiyat teklifiyle ilerliyor.
 * Müşteri aklındaki stand tasarımını kısaca yazar ve bir fiyat önerir -> POST /api/offers
 * Sonra teklif sayfasına (/offer?id=...) gider. Orada şirket onaylar ya da yeni fiyat verir,
 * müşteri kabul ederse ödeme yapılır (bu kısım OfferPage'de zaten vardı).
 */
const steps = [
  'Describe your stand idea and suggest a price.',
  'MRC accepts your price or sends a new one.',
  'If you accept, you pay and we start the project.',
];

export default function FairQuoteForm() {
  const { me } = useAuth();
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [serviceId, setServiceId] = useState(null);
  const [design, setDesign] = useState('');
  const [price, setPrice] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  // Sadece fuar (FUAR) bölümündeki hizmet türlerini al
  useEffect(() => {
    api.get('/service-types').then((res) => {
      const fair = res.data.filter((s) => s.section === 'FUAR');
      setServices(fair);
      if (fair.length) setServiceId(fair[0].id);
    }).catch((err) => setError(formError(err)));
  }, []);

  async function send(e) {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const res = await api.post('/offers', { serviceTypeId: serviceId, price: Number(price), note: design });
      navigate(`/offer?id=${res.data.id}`); // pazarlık ve ödeme teklif sayfasında
    } catch (err) {
      setError(formError(err));
    } finally {
      setSending(false);
    }
  }

  const service = services.find((s) => s.id === serviceId);

  return (
    <div className="quote-layout">
      {/* SOL: nasıl çalışır */}
      <Paper sx={{ p: 2.5 }}>
        <Typography variant="h3" component="h2" sx={{ mb: 1 }}>Custom fair stand</Typography>
        <Typography color="text.secondary" sx={{ fontSize: 14, mb: 2 }}>
          Every stand is designed for your brand, so there is no fixed price. Tell us your idea and make an offer.
        </Typography>
        {steps.map((s, i) => (
          <div key={s} className="step-row">
            <span className="step-number">
              {i + 1}
            </span>
            <Typography sx={{ fontSize: 14 }}>{s}</Typography>
          </div>
        ))}
        <Button component={RouterLink} to="/projects" color="inherit" sx={{ mt: 1, bgcolor: colors.input }}>
          See our past stands
        </Button>
      </Paper>

      {/* SAĞ: teklif formu (giriş yapmamışsa giriş butonu) */}
      {!me ? (
        <Paper sx={{ p: 2.5 }}>
          <Typography sx={{ mb: 2 }}>Please sign in to request a quote.</Typography>
          <Button variant="contained" onClick={() => navigate('/login', { state: { from: '/shop?tab=fair' } })}>
            Sign in
          </Button>
        </Paper>
      ) : (
        <Paper component="form" onSubmit={send} sx={{ p: 2.5, display: 'grid', gap: 2 }}>
          <Typography variant="h3" component="h2">Request a quote</Typography>
          {services.length > 1 && (
            <ToggleButtonGroup exclusive value={serviceId} onChange={(_, v) => v && setServiceId(v)} sx={{ ...toggleSx, flexWrap: 'wrap' }}>
              {services.map((s) => <ToggleButton key={s.id} value={s.id}>{s.name}</ToggleButton>)}
            </ToggleButtonGroup>
          )}
          {service && (
            <div>
              <StatusChip label={`Example range: ${formatPrice(service.minPrice)} – ${formatPrice(service.maxPrice)}`} tone="warning" />
            </div>
          )}
          <TextField
            label="Describe your stand design" required multiline minRows={4} value={design}
            onChange={(e) => setDesign(e.target.value)} inputProps={{ maxLength: 2000 }}
            placeholder="Fair name, stand size (m²), colors, a meeting table, shelves for products..."
          />
          <TextField
            label="Your price offer" type="number" required value={price} onChange={(e) => setPrice(e.target.value)}
            inputProps={{ min: 1 }} InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
          />
          {error && <Alert severity="error">{error}</Alert>}
          <div>
            <Button type="submit" variant="contained" disabled={sending || !serviceId}>
              {sending ? 'Sending...' : 'Send quote request'}
            </Button>
          </div>
        </Paper>
      )}
    </div>
  );
}
