import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, IconButton, InputAdornment, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import api from '../../api';
import ImageUploader from '../../components/ImageUploader';
import { Loading, LoadError } from '../../components/Loading';
import { toggleSx } from '../ShopPage';
import { formError, outlinedSx } from './shared';

/*
 * ÜRÜN FORMU: hem "Add Product" sekmesinde (yeni ürün) hem "Update Stock > Edit"te (düzenleme) kullanılır.
 * - productId yoksa: boş form, kaydedince POST /api/company/products
 * - productId varsa: önce GET /api/company/products/{id} ile form doldurulur, kaydedince PUT /api/company/products/{id}
 * Aynı formu iki yerde kullanmak kod tekrarını önler (bir değişiklik iki yeri birden düzeltir).
 */
const emptyForm = {
  name: '', description: '', section: 'MOBILYA', subCategory: '', basePrice: '', stock: '',
};

export default function ProductForm({ productId, onSaved, onCancel }) {
  const isEdit = !!productId;
  const [form, setForm] = useState(emptyForm);
  const [options, setOptions] = useState([]); // [{ id?, groupName, value, extraPrice }]
  const [images, setImages] = useState([]);   // ["/uploads/products/....jpg", ...]
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Düzenleme modunda ürünün mevcut bilgilerini forma doldur
  useEffect(() => {
    if (!isEdit) return;
    api.get(`/company/products/${productId}`)
      .then(({ data: p }) => {
        setForm({
          name: p.name, description: p.description || '', section: p.section, subCategory: p.subCategory || '',
          basePrice: String(p.basePrice), stock: String(p.stock),
        });
        setOptions(p.options.map((o) => ({ id: o.id, groupName: o.groupName, value: o.value, extraPrice: String(o.extraPrice) })));
        setImages(p.images);
      })
      .catch((err) => setLoadError(formError(err)))
      .finally(() => setLoading(false));
  }, [isEdit, productId]);

  // Tek bir fonksiyonla bütün metin kutularını güncelle (input'un "name" özelliğine göre)
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function updateOption(index, field, val) {
    setOptions(options.map((o, i) => (i === index ? { ...o, [field]: val } : o)));
  }

  async function handleSubmit(e) {
    e.preventDefault(); // formun sayfayı yenilemesini engelle
    setError('');
    setSaving(true);
    try {
      const body = {
        ...form,
        basePrice: Number(form.basePrice),
        stock: Number(form.stock),
        options: options.map((o) => ({ ...o, extraPrice: Number(o.extraPrice || 0) })),
        images,
      };
      const res = isEdit
        ? await api.put(`/company/products/${productId}`, body)
        : await api.post('/company/products', body);
      if (!isEdit) {
        // Yeni ürün eklendiyse formu temizle
        setForm(emptyForm);
        setOptions([]);
        setImages([]);
      }
      onSaved?.(res.data);
    } catch (err) {
      setError(formError(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading />;
  if (loadError) return <LoadError message={loadError} />;

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2 }}>
      <ToggleButtonGroup exclusive value={form.section} onChange={(_, v) => v && setForm({ ...form, section: v })} sx={toggleSx}>
        <ToggleButton value="FUAR">Fair products</ToggleButton>
        <ToggleButton value="MOBILYA">Furniture</ToggleButton>
      </ToggleButtonGroup>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <TextField label="Product name" name="name" value={form.name} onChange={handleChange} required inputProps={{ maxLength: 120 }} />
        <TextField label="Category (e.g. Dining, Display)" name="subCategory" value={form.subCategory} onChange={handleChange} inputProps={{ maxLength: 60 }} />
        <TextField
          label="Price" name="basePrice" type="number" value={form.basePrice} onChange={handleChange} required
          inputProps={{ min: 1, step: '0.01' }}
          InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
        />
        <TextField label="Stock" name="stock" type="number" value={form.stock} onChange={handleChange} required inputProps={{ min: 0 }} />
      </Box>

      <TextField label="Description" name="description" value={form.description} onChange={handleChange} multiline minRows={3} inputProps={{ maxLength: 2000 }} />

      {/* Fotoğraflar */}
      <Box>
        <Typography sx={{ fontWeight: 700, mb: 1 }}>Photos</Typography>
        <ImageUploader folder="products" value={images} onChange={setImages} />
      </Box>

      {/* Seçenekler: müşteri ürün sayfasında bunlardan seçim yapar, ek fiyat toplam fiyata eklenir */}
      <Box>
        <Typography sx={{ fontWeight: 700 }}>Options</Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: 13, mb: 1.5 }}>
          For example Color: Walnut (+$0) or Material: Solid wood (+$60).
        </Typography>
        {options.map((o, i) => (
          <Box key={o.id ?? `new-${i}`} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 140px auto' }, gap: 1.5, mb: 1.5, alignItems: 'center' }}>
            <TextField size="small" label="Option group" value={o.groupName} onChange={(e) => updateOption(i, 'groupName', e.target.value)} required />
            <TextField size="small" label="Value" value={o.value} onChange={(e) => updateOption(i, 'value', e.target.value)} required />
            <TextField
              size="small" label="Extra price" type="number" value={o.extraPrice}
              onChange={(e) => updateOption(i, 'extraPrice', e.target.value)} inputProps={{ min: 0, step: '0.01' }}
              InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
            />
            <IconButton aria-label="Remove option" onClick={() => setOptions(options.filter((_, idx) => idx !== i))}>
              <DeleteOutlinedIcon />
            </IconButton>
          </Box>
        ))}
        <Button variant="outlined" startIcon={<AddIcon />} sx={outlinedSx}
          onClick={() => setOptions([...options, { groupName: '', value: '', extraPrice: '0' }])}>
          Add option
        </Button>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button type="submit" variant="contained" disabled={saving}>
          {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Save product'}
        </Button>
        {onCancel && <Button variant="outlined" sx={outlinedSx} onClick={onCancel}>Cancel</Button>}
      </Box>
    </Box>
  );
}
