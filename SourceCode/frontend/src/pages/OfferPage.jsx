import { useEffect, useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import {
  Alert, Box, Button, InputAdornment, MenuItem, Paper, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import PageHeader from '../components/PageHeader';
import StatusChip from '../components/StatusChip';
import { Loading } from '../components/Loading';
import api, { formError } from '../api';
import { formatPrice, offerStatus } from '../utils/format';
import { toggleSx } from './ShopPage';
import { formatCardNumber, formatExpiry } from './CartPage';
import { colors } from '../theme';

/*
 * TEKLİF VER / PAZARLIK (Figma: "Teklif Ver")
 * Sol "New offer": müşteri hizmeti seçer (fiyat aralığı şirketin belirlediği aralıktır), tutar ve not yazar.
 *   -> POST /api/offers
 * Sağ "Offer negotiation": seçili teklifin görüşme geçmişi ve duruma göre butonlar:
 *   - COUNTERED (şirket karşı teklif verdi): Accept / Reject / yeni tutar gönder
 *   - ACCEPTED (anlaşıldı): demo ödeme formu -> POST /api/offers/{id}/pay -> sipariş oluşur
 * Sadece kendi teklifleri gelir: backend GET /api/offers/my ile giriş yapan kullanıcının tekliflerini döndürür.
 */
const shortDate = (v) => new Date(v).toLocaleDateString('en-US', { day: 'numeric', month: 'short' });

// Görüşme mesajının başlığı: "First offer: $95,000", "Counter offer: $108,000"...
function messageTitle(m, isFirst) {
  if (m.price) {
    if (m.sender === 'COMPANY') return `Counter offer: ${formatPrice(m.price)}`;
    return `${isFirst ? 'First offer' : 'New offer'}: ${formatPrice(m.price)}`;
  }
  return m.message;
}

function Negotiation({ offer, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newNote, setNewNote] = useState('');
  const [card, setCard] = useState({ cardHolder: '', cardNumber: '', expiry: '', cvc: '' });
  const [paidOrder, setPaidOrder] = useState(null);
  const st = offerStatus[offer.status];

  // Bütün butonlar bunu kullanır: isteği gönder, güncel teklifi üst bileşene ver
  async function run(path, body) {
    setError('');
    setBusy(true);
    try {
      const res = await api.post(`/offers/${offer.id}/${path}`, body);
      if (path === 'pay') {
        setPaidOrder(res.data); // ödeme cevabı sipariştir
        onChange();
      } else {
        onChange(res.data);
      }
      setNewPrice('');
      setNewNote('');
    } catch (err) {
      setError(formError(err));
    } finally {
      setBusy(false);
    }
  }

  let firstCustomerPriceSeen = false;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, gap: 1 }}>
        <Typography sx={{ fontWeight: 600 }}>{offer.serviceName}</Typography>
        <StatusChip label={st.label} tone={st.tone} />
      </Box>

      {/* Görüşme geçmişi */}
      <Box sx={{ display: 'grid', gap: 1.25 }}>
        {offer.messages.map((m, i) => {
          const isFirst = m.sender === 'CUSTOMER' && m.price && !firstCustomerPriceSeen;
          if (isFirst) firstCustomerPriceSeen = true;
          const title = messageTitle(m, isFirst);
          return (
            <Box key={i} sx={{ border: `1px solid ${colors.cardBorder}`, borderRadius: 2, p: 1.5, bgcolor: colors.input }}>
              <Typography sx={{ fontSize: 11, color: m.sender === 'COMPANY' ? 'primary.main' : 'text.secondary' }}>
                {m.sender === 'COMPANY' ? 'MRC' : 'You'} · {shortDate(m.createdAt)}
              </Typography>
              <Typography sx={{ fontWeight: 700, mt: 0.25 }}>{title}</Typography>
              {m.price && m.message && m.message !== 'New offer' && (
                <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>{m.message}</Typography>
              )}
            </Box>
          );
        })}
      </Box>

      {error && <Alert severity="error" sx={{ mt: 1.5 }}>{error}</Alert>}

      {/* Şirket karşı teklif verdi: kabul et, reddet ya da yeni tutar öner */}
      {offer.status === 'COUNTERED' && (
        <Box sx={{ mt: 2, display: 'grid', gap: 1.25 }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="contained" disabled={busy} onClick={() => run('accept')}>Accept</Button>
            <Button variant="outlined" disabled={busy} onClick={() => run('reject')} sx={{ borderColor: colors.cardBorder, color: 'text.primary' }}>Reject</Button>
          </Box>
          <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 1 }}>Or send a new amount:</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '140px 1fr auto' }, gap: 1 }}>
            <TextField size="small" type="number" placeholder="Amount" value={newPrice} onChange={(e) => setNewPrice(e.target.value)}
              inputProps={{ min: 1, 'aria-label': 'New amount' }}
              InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }} />
            <TextField size="small" placeholder="Message" value={newNote} onChange={(e) => setNewNote(e.target.value)} inputProps={{ maxLength: 2000, 'aria-label': 'Message' }} />
            <Button variant="outlined" disabled={busy || !newPrice || !newNote.trim()}
              onClick={() => run('messages', { message: newNote.trim(), price: Number(newPrice) })}
              sx={{ borderColor: colors.cardBorder, color: 'text.primary' }}>
              Send
            </Button>
          </Box>
        </Box>
      )}

      {offer.status === 'PENDING' && (
        <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 2 }}>MRC will reply to your offer soon.</Typography>
      )}

      {/* Anlaşıldı: demo ödeme */}
      {offer.status === 'ACCEPTED' && !paidOrder && (
        <Box component="form" onSubmit={(e) => { e.preventDefault(); run('pay', card); }} sx={{ mt: 2, display: 'grid', gap: 1.5 }}>
          <Typography sx={{ fontWeight: 700 }}>Agreed price: {formatPrice(offer.agreedPrice)}</Typography>
          <Box><StatusChip label="No real charge" tone="info" /></Box>
          <TextField size="small" label="Name on card" required value={card.cardHolder} onChange={(e) => setCard({ ...card, cardHolder: e.target.value })} autoComplete="off" />
          <TextField size="small" label="Card number" required placeholder="0000 0000 0000 0000" value={card.cardNumber}
            onChange={(e) => setCard({ ...card, cardNumber: formatCardNumber(e.target.value) })} inputProps={{ inputMode: 'numeric' }} autoComplete="off" />
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
            <TextField size="small" label="Expiry" required placeholder="MM/YY" value={card.expiry}
              onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })} inputProps={{ inputMode: 'numeric' }} autoComplete="off" />
            <TextField size="small" label="Security code" required placeholder="000" value={card.cvc}
              onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, '').slice(0, 3) })} inputProps={{ inputMode: 'numeric' }} autoComplete="off" />
          </Box>
          <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Demo test card: 4242 4242 4242 4242</Typography>
          <Box><Button type="submit" variant="contained" disabled={busy}>{busy ? 'Processing...' : 'Complete demo payment'}</Button></Box>
        </Box>
      )}

      {paidOrder && (
        <Alert severity="success" sx={{ mt: 2 }}>
          Payment completed. Order {paidOrder.orderNo} was added to <RouterLink to="/account" style={{ color: 'inherit' }}>My Orders</RouterLink>.
        </Alert>
      )}
    </Box>
  );
}

export default function OfferPage() {
  const [searchParams] = useSearchParams(); // /offer?id=5 -> 5 numaralı teklif açık gelsin
  const [services, setServices] = useState([]);
  const [offers, setOffers] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const [serviceId, setServiceId] = useState(null);
  const [price, setPrice] = useState('');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function loadOffers(preferId) {
    const res = await api.get('/offers/my');
    setOffers(res.data);
    const wanted = preferId ?? Number(searchParams.get('id'));
    const exists = res.data.find((o) => o.id === wanted);
    setSelectedId(exists ? exists.id : res.data[0]?.id ?? null);
  }

  useEffect(() => {
    api.get('/service-types').then((res) => {
      setServices(res.data);
      if (res.data.length) setServiceId(res.data[0].id);
    }).catch((err) => setError(formError(err)));
    loadOffers().catch((err) => setError(formError(err)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function sendOffer(e) {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const res = await api.post('/offers', { serviceTypeId: serviceId, price: Number(price), note });
      setPrice('');
      setNote('');
      await loadOffers(res.data.id); // yeni teklif sağ tarafta açılsın
    } catch (err) {
      setError(formError(err));
    } finally {
      setSending(false);
    }
  }

  // Negotiation bir işlem yapınca: güncel teklif geldiyse listede değiştir, gelmediyse listeyi yeniden çek
  function handleChange(updated) {
    if (updated) setOffers((list) => list.map((o) => (o.id === updated.id ? updated : o)));
    else loadOffers(selectedId);
  }

  const service = services.find((s) => s.id === serviceId);
  const selected = offers?.find((o) => o.id === selectedId);

  return (
    <>
      <PageHeader crumb="SERVICES / PRICING" title="Make an Offer" subtitle="Set a budget for your project and discuss your offer with MRC." />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3, alignItems: 'start' }}>
        {/* SOL: yeni teklif */}
        <Paper component="form" onSubmit={sendOffer} sx={{ p: 2.5, display: 'grid', gap: 2 }}>
          <Typography variant="h3" component="h2">New offer</Typography>
          <ToggleButtonGroup exclusive value={serviceId} onChange={(_, v) => v && setServiceId(v)} sx={{ ...toggleSx, flexWrap: 'wrap' }}>
            {services.map((s) => <ToggleButton key={s.id} value={s.id}>{s.name}</ToggleButton>)}
          </ToggleButtonGroup>
          {service && (
            <Box>
              <StatusChip label={`Example range: ${formatPrice(service.minPrice)} – ${formatPrice(service.maxPrice)}`} tone="warning" />
            </Box>
          )}
          <TextField
            label="Your offer" type="number" required value={price} onChange={(e) => setPrice(e.target.value)}
            inputProps={{ min: 1 }} InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
          />
          <TextField
            label="Your note" multiline minRows={3} value={note} onChange={(e) => setNote(e.target.value)}
            placeholder="We are thinking of a 24 m² modular fair stand." inputProps={{ maxLength: 2000 }}
          />
          {error && <Alert severity="error">{error}</Alert>}
          <Box><Button type="submit" variant="contained" disabled={sending || !serviceId}>{sending ? 'Sending...' : 'Send offer'}</Button></Box>
        </Paper>

        {/* SAĞ: görüşme */}
        <Paper sx={{ p: 2.5 }}>
          <Typography variant="h3" component="h2" sx={{ mb: 2 }}>Offer negotiation</Typography>
          {!offers && <Loading />}
          {offers && offers.length === 0 && <Typography color="text.secondary">You have no offers yet. Send your first offer on the left.</Typography>}
          {offers && offers.length > 1 && (
            <TextField select fullWidth size="small" label="Your offers" value={selectedId ?? ''} onChange={(e) => setSelectedId(e.target.value)} sx={{ mb: 2 }}>
              {offers.map((o) => (
                <MenuItem key={o.id} value={o.id}>{o.serviceName} · {formatPrice(o.customerPrice)} · {offerStatus[o.status].label}</MenuItem>
              ))}
            </TextField>
          )}
          {selected && <Negotiation key={selected.id} offer={selected} onChange={handleChange} />}
        </Paper>
      </Box>

      <Button component={RouterLink} to="/account" color="inherit" sx={{ mt: 3, mb: 6, bgcolor: colors.card }}>← Back to my account</Button>
    </>
  );
}
