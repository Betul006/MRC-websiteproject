import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Paper, Snackbar, TextField, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import PageHeader from '../components/PageHeader';
import Gallery from '../components/Gallery';
import StatusChip from '../components/StatusChip';
import { Loading, LoadError } from '../components/Loading';
import api, { errorMessage } from '../api';
import { useAuth } from '../auth/AuthContext';
import { useCart } from '../cart/CartContext';
import { formatPrice, productImage, sectionLabel, uploadUrl } from '../utils/format';
import { colors } from '../theme';

/*
 * ÜRÜN DETAYI: fotoğraflar, renk/malzeme/ölçü seçimi, adet, canlı toplam fiyat, Sepete Ekle
 * ve altta Sorular & Cevaplar (hocanın 4. maddesi: müşteri ürün hakkında soru sorar).
 */
export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { me } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState({}); // { "Renk": optionId, "Malzeme": optionId, ... }
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // Soru sorma penceresi
  const [askOpen, setAskOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [askState, setAskState] = useState('form'); // form | sending | done
  const [askError, setAskError] = useState('');

  useEffect(() => {
    api.get(`/products/${id}`)
      .then((res) => {
        setProduct(res.data);
        // Her gruptan ilk seçeneği varsayılan olarak seç
        const defaults = {};
        res.data.options.forEach((o) => {
          if (!(o.groupName in defaults)) defaults[o.groupName] = o.id;
        });
        setSelected(defaults);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [id]);

  // Seçenekleri gruplara ayır: { "Renk": [..], "Malzeme": [..] }
  const groups = useMemo(() => {
    const g = {};
    (product?.options || []).forEach((o) => {
      (g[o.groupName] ||= []).push(o);
    });
    return g;
  }, [product]);

  if (error) return <LoadError message={error} />;
  if (!product) return <Loading />;

  const chosen = product.options.filter((o) => Object.values(selected).includes(o.id));
  // Ekranda gösterilen fiyat. Ödemede bu değer GÖNDERİLMEZ, backend yeniden hesaplar.
  const unitPrice = Number(product.basePrice) + chosen.reduce((s, o) => s + Number(o.extraPrice), 0);
  const images = product.images.length ? product.images.map(uploadUrl) : [productImage(product)];

  function handleAddToCart() {
    addItem({
      productId: product.id,
      name: product.name,
      optionIds: chosen.map((o) => o.id),
      optionLabels: chosen.map((o) => o.value),
      quantity,
      unitPrice,
      image: images[0],
    });
    setAdded(true);
  }

  function openAsk() {
    if (!me) {
      navigate('/login', { state: { from: `/product/${id}` } }); // soru sormak için giriş gerekli
      return;
    }
    setQuestion('');
    setAskError('');
    setAskState('form');
    setAskOpen(true);
  }

  async function sendQuestion() {
    if (question.trim().length < 3) {
      setAskError('Please write your question.');
      return;
    }
    setAskState('sending');
    try {
      await api.post(`/products/${id}/questions`, { question: question.trim() });
      setAskState('done');
    } catch (err) {
      setAskError(errorMessage(err));
      setAskState('form');
    }
  }

  return (
    <>
      <PageHeader crumb={`SHOP / ${sectionLabel[product.section]?.toUpperCase()}`} title={product.name} subtitle={product.description} />

      <div className="two-col">
        {/* Sol: fotoğraflar. Proje sayfasındaki galerinin aynısı:
            kaydırarak geçiş, küçük resimler, tam ekran ve yakından bakma */}
        <Gallery
          images={images}
          title={product.name}
          overlay={<Typography sx={{ fontSize: 14 }}>View the photos full size.</Typography>}
        />

        {/* Sağ: fiyat ve seçenekler */}
        <Paper sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div className="row-between">
            <Typography>Base price</Typography>
            <Typography color="text.secondary">{formatPrice(product.basePrice)}</Typography>
          </div>
          <div className="row-between">
            <Typography>Availability</Typography>
            {product.inStock ? <StatusChip label="In stock" tone="success" /> : <StatusChip label="Sold out" tone="error" />}
          </div>

          {Object.entries(groups).map(([group, opts]) => (
            <div key={group}>
              <Typography sx={{ fontWeight: 700, fontSize: 14, mb: 1 }}>{group}</Typography>
              <div className="chip-row">
                {opts.map((o) => {
                  const isOn = selected[group] === o.id;
                  return (
                    <Button
                      key={o.id}
                      variant={isOn ? 'contained' : 'outlined'}
                      color={isOn ? 'primary' : 'inherit'}
                      onClick={() => setSelected({ ...selected, [group]: o.id })}
                      aria-pressed={isOn}
                      sx={isOn ? undefined : { borderColor: colors.cardBorder }}
                    >
                      {o.value}{Number(o.extraPrice) > 0 ? ` +${formatPrice(o.extraPrice)}` : ''}
                    </Button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="row-between">
            <div className="qty">
              <Typography sx={{ mr: 1 }}>Quantity</Typography>
              <IconButton aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))} sx={{ border: `1px solid ${colors.cardBorder}` }}>
                <RemoveIcon fontSize="small" />
              </IconButton>
              <Typography sx={{ minWidth: 24, textAlign: 'center', fontWeight: 700 }}>{quantity}</Typography>
              <IconButton
                aria-label="Increase quantity"
                onClick={() => setQuantity(Math.min(product.stock, 20, quantity + 1))}
                disabled={quantity >= Math.min(product.stock, 20)}
                sx={{ border: `1px solid ${colors.cardBorder}` }}
              >
                <AddIcon fontSize="small" />
              </IconButton>
            </div>
            <Typography sx={{ color: 'primary.main', fontWeight: 800, fontSize: 30 }}>{formatPrice(unitPrice * quantity)}</Typography>
          </div>

          {chosen.length > 0 && (
            <Typography sx={{ fontSize: 13 }}>
              <span className="accent">Your selection: </span>
              {chosen.map((o) => o.value).join(' · ')}
            </Typography>
          )}

          <Button variant="contained" disabled={!product.inStock} onClick={handleAddToCart} sx={{ alignSelf: 'flex-start' }}>
            {product.inStock ? 'Add to Cart' : 'Out of stock'}
          </Button>
        </Paper>
      </div>

      {/* Sorular & Cevaplar */}
      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h3" component="h2" sx={{ mb: 2 }}>Questions &amp; Answers</Typography>
        {product.questions.length === 0 && (
          <Typography color="text.secondary" sx={{ mb: 2 }}>No answered questions for this product yet.</Typography>
        )}
        {product.questions.map((q) => (
          <div key={q.id} className="qa-item">
            <Typography sx={{ fontWeight: 700 }}>{q.question}</Typography>
            <Typography color="text.secondary" sx={{ fontSize: 14 }}>MRC answer: {q.answer}</Typography>
          </div>
        ))}
        <Button variant="outlined" color="inherit" onClick={openAsk} sx={{ borderColor: colors.cardBorder }}>Ask a question</Button>
      </Paper>

      <Button component={RouterLink} to="/shop" sx={{ mt: 3, bgcolor: colors.card }} color="inherit">← Back to shop</Button>

      {/* Soru sorma penceresi (Figma: "Sorunuzu MRC'ye iletin" / "Sorunuz alındı") */}
      <Dialog open={askOpen} onClose={() => setAskOpen(false)} fullWidth maxWidth="sm">
        {askState === 'done' ? (
          <>
            <DialogTitle>Your question was received</DialogTitle>
            <DialogContent>
              <Typography color="text.secondary">You can follow the answer in My Questions once MRC replies.</Typography>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button variant="contained" onClick={() => setAskOpen(false)}>Close</Button>
            </DialogActions>
          </>
        ) : (
          <>
            <DialogTitle>Send your question to MRC</DialogTitle>
            <DialogContent>
              <Typography color="text.secondary" sx={{ fontSize: 14, mb: 2 }}>The company reply appears on the product page and in My Account.</Typography>
              {askError && <Alert severity="error" sx={{ mb: 2 }}>{askError}</Alert>}
              <TextField label="Your question" multiline minRows={3} fullWidth value={question} onChange={(e) => setQuestion(e.target.value)} inputProps={{ maxLength: 1000 }} />
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button variant="contained" onClick={sendQuestion} disabled={askState === 'sending'}>Send question</Button>
              <Button color="inherit" onClick={() => setAskOpen(false)}>Cancel</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* "Sepete eklendi" bildirimi (UI/UX: kullanıcıya geri bildirim) */}
      <Snackbar
        open={added}
        autoHideDuration={3000}
        onClose={() => setAdded(false)}
        message="Added to cart"
        action={<Button color="primary" size="small" component={RouterLink} to="/cart">Go to cart</Button>}
      />
    </>
  );
}
