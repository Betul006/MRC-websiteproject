import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Alert, Button, IconButton, Paper, TextField, Typography } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import PageHeader from '../components/PageHeader';
import PhotoBox from '../components/PhotoBox';
import StatusChip from '../components/StatusChip';
import api, { errorMessage } from '../api';
import { useAuth } from '../auth/AuthContext';
import { useCart } from '../cart/CartContext';
import { formatPrice } from '../utils/format';
import { colors } from '../theme';

/*
 * SEPET VE DEMO ÖDEME
 * Ödeme formu backend'e gider (POST /api/orders). Gerçek çekim yapılmaz, kart bilgisi kaydedilmez.
 * Demo için geçerli örnek kart: 4242 4242 4242 4242
 */
export function SummaryRows({ subtotal }) {
  const row = (label, value) => (
    <div className="summary-row">
      <Typography sx={{ fontSize: 14 }}>{label}</Typography>
      <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>{value}</Typography>
    </div>
  );
  return (
    <div className="summary">
      {row('Subtotal', formatPrice(subtotal))}
      {row('Delivery', 'Free')}
      {row('Total', formatPrice(subtotal))}
    </div>
  );
}

// Kart numarasını 4'lü gruplar halinde gösterir: "4242424242424242" -> "4242 4242 4242 4242"
export function formatCardNumber(v) {
  return v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
}

// "1228" -> "12/28"
export function formatExpiry(v) {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export default function CartPage() {
  const { items, removeItem, clear, total } = useCart();
  const { me } = useAuth();
  const navigate = useNavigate();
  const [card, setCard] = useState({ cardHolder: '', cardNumber: '', expiry: '', cvc: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handlePay(e) {
    e.preventDefault();
    setError('');
    if (!me) {
      navigate('/login', { state: { from: '/cart' } }); // ödeme için giriş gerekli
      return;
    }
    setBusy(true);
    try {
      // NOT: Fiyat gönderilmiyor, sadece ürün, seçenekler ve adet
      const res = await api.post('/orders', {
        items: items.map((i) => ({ productId: i.productId, optionIds: i.optionIds, quantity: i.quantity })),
        payment: card,
      });
      clear();
      navigate('/order-complete', { state: { order: res.data } });
    } catch (err) {
      const fields = err?.response?.data?.fieldErrors;
      const firstField = fields && Object.values(fields)[0];
      setError(firstField || errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (items.length === 0) {
    return (
      <>
        <PageHeader crumb="SHOP / ORDER" title="Cart & Payment" />
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary" sx={{ mb: 2 }}>Your cart is empty.</Typography>
          <Button variant="contained" component={RouterLink} to="/shop">Go to shop</Button>
        </Paper>
      </>
    );
  }

  return (
    <>
      <PageHeader crumb="SHOP / ORDER" title="Cart & Payment" subtitle="Review your order and continue to the demo payment." />

      <div className="two-col">
        <Paper sx={{ p: 3 }}>
          <Typography variant="h3" component="h2" sx={{ mb: 2 }}>Order summary</Typography>
          {items.map((i) => (
            <div key={i.key} className="cart-item">
              <PhotoBox src={i.image} alt={i.name} sx={{ width: 96, height: 96, flex: 'none' }} />
              <div className="grow">
                <Typography sx={{ fontWeight: 600, fontSize: 18 }}>{i.name}</Typography>
                <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                  {[...i.optionLabels, `qty ${i.quantity}`].join(' · ')}
                </Typography>
                <Typography sx={{ fontSize: 14, mt: 0.5 }}>{formatPrice(i.unitPrice * i.quantity)}</Typography>
              </div>
              <IconButton aria-label={`Remove ${i.name} from cart`} onClick={() => removeItem(i.key)}>
                <DeleteOutlineIcon />
              </IconButton>
            </div>
          ))}
          <SummaryRows subtotal={total} />
        </Paper>

        <Paper component="form" onSubmit={handlePay} sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h3" component="h2">Demo payment</Typography>
          <div><StatusChip label="No real charge" tone="info" /></div>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Name on card" required value={card.cardHolder}
            onChange={(e) => setCard({ ...card, cardHolder: e.target.value })} autoComplete="off" />
          <TextField label="Card number" required placeholder="0000 0000 0000 0000" value={card.cardNumber}
            onChange={(e) => setCard({ ...card, cardNumber: formatCardNumber(e.target.value) })}
            inputProps={{ inputMode: 'numeric' }} autoComplete="off" />
          <div className="form-row">
            <TextField label="Expiry" required placeholder="MM/YY" value={card.expiry}
              onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
              inputProps={{ inputMode: 'numeric' }} autoComplete="off" />
            <TextField label="Security code" required placeholder="000" value={card.cvc}
              onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, '').slice(0, 3) })}
              inputProps={{ inputMode: 'numeric' }} autoComplete="off" />
          </div>
          <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Demo test card: 4242 4242 4242 4242</Typography>
          <Button type="submit" variant="contained" disabled={busy} sx={{ alignSelf: 'flex-start' }}>
            {busy ? 'Processing...' : 'Complete demo payment'}
          </Button>
        </Paper>
      </div>

      <Button component={RouterLink} to="/shop" color="inherit" sx={{ mt: 3, bgcolor: colors.card }}>← Continue shopping</Button>
    </>
  );
}
