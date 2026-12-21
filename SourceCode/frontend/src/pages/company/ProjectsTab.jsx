import { useState } from 'react';
import {
  Alert, Box, Button, IconButton, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import api from '../../api';
import ImageUploader from '../../components/ImageUploader';
import { Loading, LoadError } from '../../components/Loading';
import { sectionLabel, uploadUrl } from '../../utils/format';
import { toggleSx } from '../ShopPage';
import { Empty, TabTitle, formError, itemSx, outlinedSx, useApiList } from './shared';

/*
 * PROJELER sekmesi: Projeler sayfasında görünen tamamlanmış işler (fuar standları, mobilya projeleri).
 * Liste: GET /api/projects (herkese açık adres)
 * Kaydet: POST /api/company/projects (yeni)  ya da  PUT /api/company/projects/{id} (düzenleme)
 * Sil:    DELETE /api/company/projects/{id}
 * Fotoğraflar ImageUploader ile "uploads/projects" klasörüne yüklenir; ilk fotoğraf kapak olur.
 */
const emptyProject = { title: '', section: 'FUAR', fairName: '', sector: '', city: '', year: '', description: '' };

export default function ProjectsTab() {
  const { data, error, reload } = useApiList('/projects');
  const [form, setForm] = useState(null);   // null = form kapalı
  const [editId, setEditId] = useState(null);
  const [images, setImages] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function openNew() {
    setEditId(null);
    setForm(emptyProject);
    setImages([]);
    setMessage({ type: '', text: '' });
  }

  // Düzenleme: listede sadece kapak var, bütün fotoğraflar için projenin detayını çekiyoruz
  async function openEdit(id) {
    setMessage({ type: '', text: '' });
    try {
      const { data: p } = await api.get(`/projects/${id}`);
      setEditId(id);
      setForm({
        title: p.title, section: p.section, fairName: p.fairName || '', sector: p.sector || '',
        city: p.city || '', year: p.year ?? '', description: p.description || '',
      });
      setImages(p.images);
    } catch (err) {
      setMessage({ type: 'error', text: formError(err) });
    }
  }

  function close() {
    setForm(null);
    setEditId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const body = { ...form, year: form.year === '' ? null : Number(form.year), images };
      if (editId) await api.put(`/company/projects/${editId}`, body);
      else await api.post('/company/projects', body);
      setMessage({ type: 'success', text: editId ? 'Project updated.' : 'Project added.' });
      close();
      reload();
    } catch (err) {
      setMessage({ type: 'error', text: formError(err) });
    } finally {
      setSaving(false);
    }
  }

  async function remove(p) {
    if (!window.confirm(`Delete project "${p.title}"?`)) return;
    try {
      await api.delete(`/company/projects/${p.id}`);
      reload();
    } catch (err) {
      setMessage({ type: 'error', text: formError(err) });
    }
  }

  return (
    <>
      <TabTitle title="Projects" subtitle="Completed work shown on the Projects page, with a photo gallery.">
        {!form && <Button variant="contained" startIcon={<AddIcon />} onClick={openNew}>New project</Button>}
      </TabTitle>

      {message.text && <Alert severity={message.type} sx={{ mb: 2 }}>{message.text}</Alert>}

      {/* Proje formu (yeni / düzenle) */}
      {form && (
        <Box component="form" onSubmit={handleSubmit} sx={{ ...itemSx, mb: 2.5, display: 'grid', gap: 1.5 }}>
          <Typography sx={{ fontWeight: 700 }}>{editId ? 'Edit project' : 'New project'}</Typography>
          <ToggleButtonGroup exclusive value={form.section} onChange={(_, v) => v && setForm({ ...form, section: v })} sx={toggleSx}>
            <ToggleButton value="FUAR">Fair stand</ToggleButton>
            <ToggleButton value="MOBILYA">Furniture</ToggleButton>
          </ToggleButtonGroup>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
            <TextField size="small" label="Title" name="title" value={form.title} onChange={handleChange} required inputProps={{ maxLength: 150 }} />
            <TextField size="small" label="Fair name" name="fairName" value={form.fairName} onChange={handleChange} inputProps={{ maxLength: 150 }} />
            <TextField size="small" label="Sector (e.g. Food)" name="sector" value={form.sector} onChange={handleChange} inputProps={{ maxLength: 60 }} />
            <TextField size="small" label="City" name="city" value={form.city} onChange={handleChange} inputProps={{ maxLength: 60 }} />
            <TextField size="small" label="Year" name="year" type="number" value={form.year} onChange={handleChange} inputProps={{ min: 2000, max: 2100 }} />
          </Box>
          <TextField size="small" label="Description" name="description" value={form.description} onChange={handleChange} multiline minRows={3} inputProps={{ maxLength: 3000 }} />
          <Box>
            <Typography sx={{ fontWeight: 700, mb: 1 }}>Gallery photos</Typography>
            <ImageUploader folder="projects" value={images} onChange={setImages} max={20} />
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button type="submit" variant="contained" disabled={saving}>{saving ? 'Saving...' : 'Save project'}</Button>
            <Button variant="outlined" sx={outlinedSx} onClick={close}>Cancel</Button>
          </Box>
        </Box>
      )}

      {error && <LoadError message={error} />}
      {!data && !error && <Loading />}
      {data && data.length === 0 && <Empty text="No projects yet." />}
      {data && (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
          {data.map((p) => (
            <Box key={p.id} sx={{ ...itemSx, p: 1.5, display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Box sx={{ width: 72, height: 56, borderRadius: 1.5, flexShrink: 0, bgcolor: '#2e2520', backgroundImage: p.coverImage ? `url("${uploadUrl(p.coverImage)}")` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700, fontSize: 14 }} noWrap>{p.title}</Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: 12 }}>
                  {p.section === 'FUAR' ? 'Fair stand' : sectionLabel[p.section]}{p.sector ? ` · ${p.sector}` : ''}{p.year ? ` · ${p.year}` : ''}
                </Typography>
              </Box>
              <IconButton aria-label={`Edit ${p.title}`} onClick={() => openEdit(p.id)}><EditOutlinedIcon /></IconButton>
              <IconButton aria-label={`Delete ${p.title}`} onClick={() => remove(p)}><DeleteOutlineIcon /></IconButton>
            </Box>
          ))}
        </Box>
      )}
    </>
  );
}
