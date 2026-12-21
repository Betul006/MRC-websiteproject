import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button, Paper, Typography } from '@mui/material';
import NorthEastIcon from '@mui/icons-material/NorthEast';
import HeroBanner from '../components/HeroBanner';
import PhotoBox, { hoverZoomSx } from '../components/PhotoBox';
import Reveal from '../components/Reveal';
import { Loading, LoadError } from '../components/Loading';
import api, { errorMessage } from '../api';
import { formatPrice, productImage } from '../utils/format';
import { darkBtnSx } from './FairPage';

/*
 * MOBİLYA SAYFASI (Figma: "Mekânınıza ait mobilyalar.")
 * Üstte fotoğraflı başlık, altta "Featured products": GET /api/products?section=MOBILYA ile ilk 3 ürün.
 */
export default function FurniturePage() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/products', { params: { section: 'MOBILYA' } })
      .then((res) => setProducts(res.data.slice(0, 3)))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  return (
    <>
      <HeroBanner
        image="/images/mobilya.jpg"
        video="/videos/mobilya.mp4"
        alt="Custom furniture"
        crumb="02 / CUSTOM FURNITURE"
        title="Furniture made for your space."
        text="From materials to measurements, we decide every detail together."
        actions={(
          <>
            <Button variant="contained" component={RouterLink} to="/appointment">Book Appointment</Button>
            <Button component={RouterLink} to="/offer" sx={darkBtnSx}>Make an Offer</Button>
          </>
        )}
        corner={<Button component={RouterLink} to="/assistant" sx={{ bgcolor: '#f4ece1', color: '#1a1512', '&:hover': { bgcolor: '#fff' } }}>AI Assistant</Button>}
      />

      <div className="section-head">
        <Typography variant="h2" component="h2" sx={{ fontSize: 24 }}>Featured products</Typography>
        <Button component={RouterLink} to="/shop" endIcon={<NorthEastIcon fontSize="small" />} sx={darkBtnSx}>Go to shop</Button>
      </div>

      {error && <LoadError message={error} />}
      {!products && !error && <Loading />}
      <div className="card-grid">
        {products?.map((p, i) => (
          <Reveal key={p.id} delay={i * 90}>
          <Paper component={RouterLink} to={`/product/${p.id}`}
            sx={{ overflow: 'hidden', textDecoration: 'none', color: 'text.primary', display: 'block', ...hoverZoomSx }}>
            <PhotoBox src={productImage(p)} alt={p.name} sx={{ aspectRatio: '16 / 9', borderRadius: 0 }} />
            <div className="card-body">
              <Typography sx={{ color: 'primary.main', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                {p.subCategory}
              </Typography>
              <Typography sx={{ fontWeight: 700, fontSize: 17, mt: 0.5 }}>{p.name}</Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: 13 }}>
                {formatPrice(p.basePrice)} · {p.inStock ? 'In stock' : 'Sold out'}
              </Typography>
            </div>
          </Paper>
          </Reveal>
        ))}
      </div>
    </>
  );
}
