import { useState } from 'react';
import { Alert, Box, Button, InputAdornment, TextField, Typography } from '@mui/material';
import api from '../../api';
import StatusChip from '../../components/StatusChip';
import { Loading, LoadError } from '../../components/Loading';
import { formatDate, formatDateTime, formatPrice, offerStatus } from '../../utils/format';
import { Empty, TabTitle, formError, itemSx, outlinedSx, useApiList } from './shared';
import { colors } from '../../theme';

/*
 * TEKLİFLER sekmesi (pazarlık)
 * Müşteri, fiyat aralığı içinden bir teklif verir. Şirket:
 *  - Approve  -> müşterinin fiyatı kabul edilir (POST /offers/{id}/accept), müşteri ödeme yapabilir
 *  - Counter  -> karşı fiyat + mesaj gönderir (POST /offers/{id}/counter)
 *  - Message  -> fiyat vermeden sadece mesaj yazar (POST /offers/{id}/messages)
 *  - Reject   -> teklifi reddeder (POST /offers/{id}/reject)
 * Kapanmış tekliflerde (Agreed / Rejected / Paid) yeni işlem yapılamaz; backend de bunu kontrol ediyor.
 */
const CLOSED = ['ACCEPTED', 'REJECTED', 'PAID'];

function OfferCard({ offer, onDone }) {
  const [text, setText] = useState('');
  const [price, setPrice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const st = offerStatus[offer.status];
  const closed = CLOSED.includes(offer.status);

  // Bütün butonlar bu fonksiyonu kullanır: isteği gönder, kutuları temizle, listeyi yenile
  async function run(path, body) {
    setError('');
    setBusy(true);
    try {
      await api.post(`/company/offers/${offer.id}/${path}`, body);
      setText('');
      setPrice('');
      await onDone();
    } catch (err) {
      setError(formError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Box sx={{ ...itemSx, mb: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography sx={{ fontWeight: 700 }}>{offer.serviceName}</Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: 13 }}>
            {offer.customerName} · {formatDate(offer.createdAt)} · Price range {formatPrice(offer.minPrice)}–{formatPrice(offer.maxPrice)}
          </Typography>
        </Box>
        <StatusChip label={st.label} tone={st.tone} />
      </Box>

      <Typography sx={{ mt: 1.25, fontSize: 14 }}>
        Customer offer: <b>{formatPrice(offer.customerPrice)}</b>
        {offer.agreedPrice && <> · Agreed price: <b>{formatPrice(offer.agreedPrice)}</b></>}
      </Typography>
      {offer.note && <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.5 }}>Note: {offer.note}</Typography>}

      {/* Görüşme geçmişi: şirket mesajları sağda, müşteri mesajları solda */}
      {offer.messages.length > 0 && (
        <Box sx={{ mt: 1.5, display: 'grid', gap: 1 }}>
          {offer.messages.map((m, i) => {
            const mine = m.sender === 'COMPANY';
            return (
              <Box key={i} sx={{ justifySelf: mine ? 'end' : 'start', maxWidth: '80%', bgcolor: mine ? '#3d2a1e' : colors.card, border: `1px solid ${colors.cardBorder}`, borderRadius: 2, px: 1.5, py: 1 }}>
                <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>
                  {mine ? 'MRC' : offer.customerName} · {formatDateTime(m.createdAt)}
                </Typography>
                <Typography sx={{ fontSize: 14 }}>
                  {m.message}{m.price ? ` — ${formatPrice(m.price)}` : ''}
                </Typography>
              </Box>
            );
          })}
        </Box>
      )}

      {!closed && (
        <Box sx={{ mt: 2, display: 'grid', gap: 1.25 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 160px' }, gap: 1.25 }}>
            <TextField size="small" placeholder="Message to the customer" value={text} onChange={(e) => setText(e.target.value)} inputProps={{ maxLength: 2000, 'aria-label': 'Message' }} />
            <TextField
              size="small" type="number" placeholder="Counter price" value={price} onChange={(e) => setPrice(e.target.value)}
              inputProps={{ min: 1, 'aria-label': 'Counter price' }}
              InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
            />
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {offer.status === 'PENDING' && (
              <Button variant="contained" disabled={busy} onClick={() => run('accept')}>Approve {formatPrice(offer.customerPrice)}</Button>
            )}
            <Button variant="outlined" sx={outlinedSx} disabled={busy || !text.trim() || !price}
              onClick={() => run('counter', { message: text.trim(), price: Number(price) })}>
              Send counter offer
            </Button>
            <Button variant="outlined" sx={outlinedSx} disabled={busy || !text.trim()}
              onClick={() => run('messages', { message: text.trim() })}>
              Send message
            </Button>
            <Button color="error" disabled={busy} onClick={() => run('reject')}>Reject</Button>
          </Box>
        </Box>
      )}
      {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
    </Box>
  );
}

export default function OffersTab({ onChanged }) {
  const { data, error, reload } = useApiList('/company/offers');

  async function refresh() {
    await reload();
    onChanged?.();
  }

  function content() {
    if (error) return <LoadError message={error} />;
    if (!data) return <Loading />;
    if (data.length === 0) return <Empty text="There are no offers yet." />;
    // Açık teklifler üstte
    const sorted = [...data].sort((a, b) => CLOSED.includes(a.status) - CLOSED.includes(b.status));
    return sorted.map((o) => <OfferCard key={o.id} offer={o} onDone={refresh} />);
  }

  return (
    <>
      <TabTitle title="Offers" subtitle="Approve an offer, send a counter price or reply with a message." />
      {content()}
    </>
  );
}
