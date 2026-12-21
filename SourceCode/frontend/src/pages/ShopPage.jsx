import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import {
  Button, FormControl, InputLabel, MenuItem, Paper, Select, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import NorthEastIcon from '@mui/icons-material/NorthEast';
import FairQuoteForm from './shop/FairQuoteForm';
import PageHeader from '../components/PageHeader';
import PhotoBox from '../components/PhotoBox';
import Reveal from '../components/Reveal';
import StatusChip from '../components/StatusChip';
import { Loading, LoadError } from '../components/Loading';
import api, { errorMessage } from '../api';
import { formatPrice, productImage } from '../utils/format';
import { colors } from '../theme';

/*
 * MAĞAZA iki sekme:
 * - Furniture: normal alışveriş. Ürünler backend'den (GET /api/products?section=MOBILYA) gelir.
 *   Fiyat aralığı, kategori, "yalnızca stoktakiler" filtreleri ve sıralama tarayıcıda uygulanır.
 *   Üstte "Custom furniture" kutusu var: özel tasarım için randevu sayfasına gider.
 * - Fair Stands: hazır ürün yok, FairQuoteForm ile fiyat teklifi istenir.
 */
const priceRanges = {
  all: { label: 'All prices', test: () => true },
  low: { label: 'Under $300', test: (p) => p < 300 },
  mid: { label: '$300 – $1,000', test: (p) => p >= 300 && p <= 1000 },
  high: { label: 'Over $1,000', test: (p) => p > 1000 },
};

export const toggleSx = {
  gap: 1,
  '& .MuiToggleButton-root': { border: `1px solid ${colors.cardBorder} !important`, borderRadius: '10px !important', px: 2, fontWeight: 700, textTransform: 'none' },
  '& .Mui-selected, & .MuiToggleButton-root[aria-pressed="true"]': { bgcolor: 'primary.main !important', color: `${colors.bg} !important`, opacity: 1 },
};

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') === 'fair' ? 'fair' : 'furniture'; // /shop?tab=fair -> fuar sekmesi açık
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [price, setPrice] = useState('all');
  const [category, setCategory] = useState('all');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sort, setSort] = useState('recommended');

  // Mağazada sadece mobilya ürünleri satılıyor
  useEffect(() => {
    api.get('/products', { params: { section: 'MOBILYA' } })
      .then((res) => setProducts(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => [...new Set(products.map((p) => p.subCategory).filter(Boolean))], [products]);

  const visible = useMemo(() => {
    let list = products.filter((p) => priceRanges[price].test(Number(p.basePrice)));
    if (category !== 'all') list = list.filter((p) => p.subCategory === category);
    if (onlyInStock) list = list.filter((p) => p.inStock);
    if (sort === 'priceAsc') list = [...list].sort((a, b) => a.basePrice - b.basePrice);
    if (sort === 'priceDesc') list = [...list].sort((a, b) => b.basePrice - a.basePrice);
    return list;
  }, [products, price, category, onlyInStock, sort]);

  function clearFilters() {
    setPrice('all');
    setCategory('all');
    setOnlyInStock(false);
  }

  return (
    <>
      <PageHeader crumb="MRC SELECTION / SHOP" title="Shop" subtitle="Buy furniture for your home or get a quote for your fair stand." />

      <ToggleButtonGroup
        exclusive value={tab} sx={{ ...toggleSx, mb: 3 }}
        onChange={(_, v) => v && setSearchParams(v === 'fair' ? { tab: 'fair' } : {})}
      >
        <ToggleButton value="furniture">Furniture</ToggleButton>
        <ToggleButton value="fair">Fair Stands</ToggleButton>
      </ToggleButtonGroup>

      {tab === 'fair' ? <FairQuoteForm /> : (
        <>
          {/* Özel tasarım mobilya: randevu sayfasına "custom" bilgisiyle gider */}
          <Paper sx={{ p: 2.5, mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <div>
              <Typography variant="h3" component="h2">Custom furniture</Typography>
              <Typography color="text.secondary" sx={{ fontSize: 14 }}>
                Can't find what you want? Book a meeting and describe the design you have in mind.
              </Typography>
            </div>
            <Button variant="contained" component={RouterLink} to="/appointment?custom=1">Design your own</Button>
          </Paper>

          <div className="shop-layout">
            {/* Sol: filtreler */}
            <Paper sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Typography variant="h3" component="h2">Filters</Typography>
              <FormControl size="small" fullWidth>
                <InputLabel id="price-label">Price range</InputLabel>
                <Select labelId="price-label" label="Price range" value={price} onChange={(e) => setPrice(e.target.value)}>
                  {Object.entries(priceRanges).map(([k, v]) => <MenuItem key={k} value={k}>{v.label}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" fullWidth>
                <InputLabel id="cat-label">Category</InputLabel>
                <Select labelId="cat-label" label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <MenuItem value="all">All</MenuItem>
                  {categories.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                </Select>
              </FormControl>
              <Button
                variant={onlyInStock ? 'contained' : 'outlined'}
                color={onlyInStock ? 'primary' : 'inherit'}
                onClick={() => setOnlyInStock(!onlyInStock)}
                sx={onlyInStock ? undefined : { borderColor: colors.cardBorder }}
                aria-pressed={onlyInStock}
              >
                In stock only
              </Button>
              <Button variant="outlined" color="inherit" onClick={clearFilters} sx={{ borderColor: colors.cardBorder }}>
                Clear filters
              </Button>
            </Paper>

            {/* Sağ: ürün listesi */}
            <div>
              <div className="section-head">
                <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>{visible.length} products</Typography>
                <FormControl size="small" sx={{ minWidth: 200 }}>
                  <Select value={sort} onChange={(e) => setSort(e.target.value)} inputProps={{ 'aria-label': 'Sort' }}>
                    <MenuItem value="recommended">Recommended</MenuItem>
                    <MenuItem value="priceAsc">Price: low to high</MenuItem>
                    <MenuItem value="priceDesc">Price: high to low</MenuItem>
                  </Select>
                </FormControl>
              </div>

              {loading && <Loading />}
              {error && <LoadError message={error} />}
              {!loading && !error && visible.length === 0 && (
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                  <Typography color="text.secondary">No products match these filters.</Typography>
                </Paper>
              )}

              <div className="shop-grid">
                {visible.map((p, i) => (
                  <Reveal key={p.id} delay={(i % 3) * 90}>
                    <Paper sx={{
                      p: 2, display: 'flex', flexDirection: 'column', gap: 1.5,
                      transition: 'transform .3s ease, border-color .3s ease',
                      '&:hover': { transform: 'translateY(-4px)', borderColor: 'primary.main' },
                      '&:hover .photo-layer': { transform: 'scale(1.06)' },
                    }}>
                      <PhotoBox src={productImage(p)} alt={p.name} sx={{ aspectRatio: '4 / 3' }} />
                      <div className="row-between">
                        <Typography sx={{ fontWeight: 700, fontSize: 18 }}>{p.name}</Typography>
                        {p.inStock ? <StatusChip label="In stock" tone="success" /> : <StatusChip label="Sold out" tone="error" />}
                      </div>
                      <Typography sx={{ color: 'primary.main', fontWeight: 800, fontSize: 20 }}>{formatPrice(p.basePrice)}</Typography>
                      <Button
                        component={RouterLink}
                        to={`/product/${p.id}`}
                        variant="outlined"
                        color="inherit"
                        endIcon={<NorthEastIcon fontSize="small" />}
                        sx={{ alignSelf: 'flex-start', borderColor: colors.cardBorder }}
                      >
                        View product
                      </Button>
                    </Paper>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
