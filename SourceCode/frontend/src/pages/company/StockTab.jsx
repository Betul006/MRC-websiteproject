import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, IconButton, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip,
} from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import api from '../../api';
import StatusChip from '../../components/StatusChip';
import { Loading, LoadError } from '../../components/Loading';
import { formatPrice, productImage, sectionLabel } from '../../utils/format';
import ProductForm from './ProductForm';
import { Empty, TabTitle, formError, useApiList } from './shared';
import { colors } from '../../theme';

/*
 * STOK GÜNCELLE sekmesi (hocanın 5. maddesi: "modify stock")
 * GET /api/company/products -> bütün ürünler (gizlenenler dahil)
 * PATCH /api/company/products/{id}/stock  -> yeni stok
 * PATCH /api/company/products/{id}/active -> ürünü mağazada geçici olarak göster / gizle
 * Kalem ikonu (Edit)  -> ProductForm açılır, PUT /api/company/products/{id}
 * Çöp kutusu (Delete) -> DELETE /api/company/products/{id}
 *   Ürün hiç sipariş edilmediyse tamamen silinir; sipariş geçmişi varsa geçmiş bozulmasın diye
 *   arşivlenir (panelden ve mağazadan kalkar, eski siparişlerde adı görünmeye devam eder).
 */
const LOW_STOCK = 3; // backend'deki "düşük stok" sınırıyla aynı

export default function StockTab({ onChanged }) {
  const { data, error, reload } = useApiList('/company/products');
  const [stocks, setStocks] = useState({}); // ürün id -> kutudaki stok değeri
  const [message, setMessage] = useState({ type: '', text: '' });
  const [editingId, setEditingId] = useState(null); // düzenlenen ürünün id'si (null = tablo görünür)

  // Liste gelince kutuları mevcut stoklarla doldur
  useEffect(() => {
    if (data) setStocks(Object.fromEntries(data.map((p) => [p.id, String(p.stock)])));
  }, [data]);

  async function saveStock(product) {
    setMessage({ type: '', text: '' });
    try {
      await api.patch(`/company/products/${product.id}/stock`, { stock: Number(stocks[product.id]) });
      setMessage({ type: 'success', text: `Stock of "${product.name}" updated.` });
      reload();
      onChanged?.();
    } catch (err) {
      setMessage({ type: 'error', text: formError(err) });
    }
  }

  async function toggleActive(product) {
    try {
      await api.patch(`/company/products/${product.id}/active`, null, { params: { value: !product.active } });
      reload();
      onChanged?.();
    } catch (err) {
      setMessage({ type: 'error', text: formError(err) });
    }
  }

  async function remove(product) {
    // Yanlışlıkla silmeye karşı onay
    if (!window.confirm(`Delete "${product.name}"? It will be removed from the shop and this list.`)) return;
    setMessage({ type: '', text: '' });
    try {
      const res = await api.delete(`/company/products/${product.id}`);
      setMessage({
        type: 'success',
        text: res.data.removedCompletely
          ? `"${product.name}" was deleted.`
          : `"${product.name}" was removed from the shop. It stays in past orders and questions.`,
      });
      reload();
      onChanged?.();
    } catch (err) {
      setMessage({ type: 'error', text: formError(err) });
    }
  }

  function content() {
    if (error) return <LoadError message={error} />;
    if (!data) return <Loading />;
    if (data.length === 0) return <Empty text="There are no products yet. Add one from the Add Product tab." />;
    return (
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Product</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Status</TableCell>
              <TableCell sx={{ minWidth: 170 }}>Stock</TableCell>
              <TableCell align="center">Visible in shop</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((p) => {
              const changed = stocks[p.id] !== String(p.stock); // kutudaki değer değiştiyse "Save" aktif olur
              const chip = p.stock === 0 ? <StatusChip label="Out of stock" tone="error" />
                : p.stock <= LOW_STOCK ? <StatusChip label="Low stock" tone="warning" />
                  : <StatusChip label="In stock" tone="success" />;
              return (
                <TableRow key={p.id} sx={{ opacity: p.active ? 1 : 0.5 }}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box sx={{ width: 44, height: 44, borderRadius: 1.5, bgcolor: '#2e2520', backgroundImage: `url("${productImage(p)}")`, backgroundSize: 'cover', backgroundPosition: 'center', flexShrink: 0 }} />
                      {p.name}
                    </Box>
                  </TableCell>
                  <TableCell>{sectionLabel[p.section]}{p.subCategory ? ` · ${p.subCategory}` : ''}</TableCell>
                  <TableCell>{formatPrice(p.basePrice)}</TableCell>
                  <TableCell>{chip}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <TextField
                        size="small" type="number" value={stocks[p.id] ?? ''} sx={{ width: 80 }}
                        inputProps={{ min: 0, 'aria-label': `Stock of ${p.name}` }}
                        onChange={(e) => setStocks({ ...stocks, [p.id]: e.target.value })}
                      />
                      <Button size="small" variant="contained" disabled={!changed || stocks[p.id] === ''} onClick={() => saveStock(p)}>
                        Save
                      </Button>
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Switch checked={p.active} onChange={() => toggleActive(p)} inputProps={{ 'aria-label': `Show ${p.name} in shop` }} />
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title="Edit">
                      <IconButton aria-label={`Edit ${p.name}`} onClick={() => { setMessage({ type: '', text: '' }); setEditingId(p.id); }}>
                        <EditOutlinedIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton aria-label={`Delete ${p.name}`} onClick={() => remove(p)}>
                        <DeleteOutlinedIcon />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    );
  }

  // Düzenleme modu: tablo yerine ürün formu görünür
  if (editingId) {
    return (
      <>
        <TabTitle title="Edit Product" subtitle="Change the name, price, stock, options or photos." />
        <ProductForm
          productId={editingId}
          onCancel={() => setEditingId(null)}
          onSaved={(p) => {
            setEditingId(null);
            setMessage({ type: 'success', text: `"${p.name}" was updated.` });
            reload();
            onChanged?.();
          }}
        />
      </>
    );
  }

  return (
    <>
      <TabTitle title="Update Stock" subtitle={`Set stock, edit or delete products. ${LOW_STOCK} or fewer items is low stock.`} />
      {message.text && <Alert severity={message.type} sx={{ mb: 2 }}>{message.text}</Alert>}
      <Box sx={{ border: `1px solid ${colors.cardBorder}`, borderRadius: 3, overflow: 'hidden' }}>{content()}</Box>
    </>
  );
}
