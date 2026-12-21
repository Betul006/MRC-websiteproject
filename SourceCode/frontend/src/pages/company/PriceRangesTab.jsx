import { useEffect, useState } from 'react';
import { Alert, Box, Button, InputAdornment, MenuItem, TextField, Typography } from '@mui/material';
import api from '../../api';
import { Loading, LoadError } from '../../components/Loading';
import { TabTitle, formError, itemSx, outlinedSx, useApiList } from './shared';

/*
 * FİYAT ARALIKLARI sekmesi: "Make an Offer" sayfasında müşteriye gösterilen hizmetler ve fiyat aralıkları.
 * Müşteri teklifini bu aralığa bakarak verir. Fiyatları ŞİRKET belirler.
 * Liste: GET /api/service-types, yeni: POST /api/company/service-types, düzenle: PUT /api/company/service-types/{id}
 * Backend, en düşük fiyat en yüksekten büyükse kaydı reddeder.
 */
const emptyService = { name: '', section: 'FUAR', minPrice: '', maxPrice: '', examplePrice: '', description: '' };

// Tek bir hizmetin formu: hem mevcut hizmetleri düzenlemek hem yeni eklemek için kullanılır
function ServiceForm({ initial, onSaved, isNew }) {
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => { setForm(initial); }, [initial]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      const body = {
        name: form.name, section: form.section, description: form.description,
        minPrice: Number(form.minPrice), maxPrice: Number(form.maxPrice),
        examplePrice: form.examplePrice === '' || form.examplePrice == null ? null : Number(form.examplePrice),
      };
      if (isNew) await api.post('/company/service-types', body);
      else await api.put(`/company/service-types/${form.id}`, body);
      setMessage({ type: 'success', text: 'Saved.' });
      if (isNew) setForm(emptyService);
      onSaved();
    } catch (err) {
      setMessage({ type: 'error', text: formError(err) });
    }
  }

  const money = { startAdornment: <InputAdornment position="start">$</InputAdornment> };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ ...itemSx, mb: 1.5, display: 'grid', gap: 1.5 }}>
      {isNew && <Typography sx={{ fontWeight: 700 }}>New service</Typography>}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr 1fr 1fr' }, gap: 1.5 }}>
        <TextField size="small" label="Service" name="name" value={form.name} onChange={handleChange} required inputProps={{ maxLength: 100 }} />
        <TextField size="small" select label="Section" name="section" value={form.section} onChange={handleChange}>
          <MenuItem value="FUAR">Fair</MenuItem>
          <MenuItem value="MOBILYA">Furniture</MenuItem>
        </TextField>
        <TextField size="small" label="Min price" name="minPrice" type="number" value={form.minPrice} onChange={handleChange} required inputProps={{ min: 1 }} InputProps={money} />
        <TextField size="small" label="Max price" name="maxPrice" type="number" value={form.maxPrice} onChange={handleChange} required inputProps={{ min: 1 }} InputProps={money} />
        <TextField size="small" label="Example" name="examplePrice" type="number" value={form.examplePrice ?? ''} onChange={handleChange} inputProps={{ min: 1 }} InputProps={money} />
      </Box>
      <TextField size="small" label="Description" name="description" value={form.description || ''} onChange={handleChange} inputProps={{ maxLength: 1000 }} />
      {message.text && <Alert severity={message.type}>{message.text}</Alert>}
      <Box>
        <Button type="submit" variant={isNew ? 'contained' : 'outlined'} sx={isNew ? undefined : outlinedSx}>
          {isNew ? 'Add service' : 'Save'}
        </Button>
      </Box>
    </Box>
  );
}

export default function PriceRangesTab() {
  const { data, error, reload } = useApiList('/service-types');

  return (
    <>
      <TabTitle title="Price Ranges" subtitle="Customers see these ranges on the Make an Offer page." />
      {error && <LoadError message={error} />}
      {!data && !error && <Loading />}
      {data && data.map((s) => <ServiceForm key={s.id} initial={s} onSaved={reload} />)}
      <ServiceForm initial={emptyService} onSaved={reload} isNew />
    </>
  );
}
