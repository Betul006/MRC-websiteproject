import { useState } from 'react';
import { Alert, Box, Button, IconButton, MenuItem, TextField, Typography } from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import api from '../../api';
import StatusChip from '../../components/StatusChip';
import { Loading, LoadError } from '../../components/Loading';
import { formatDate, jobStatus } from '../../utils/format';
import { Empty, TabTitle, formError, itemSx, outlinedSx, useApiList } from './shared';

/*
 * İŞLERİM sekmesi: şirketin üstlendiği işler (örn. fuar standı kurulumu) ve tarihleri.
 * NOT: AI randevu önerisi (Paket 7) bu işlerin olduğu günleri DOLU sayacak.
 * GET/POST /api/company/jobs, PUT/DELETE /api/company/jobs/{id}
 */
const emptyJob = { title: '', customerName: '', startDate: '', endDate: '', status: 'PLANNED', note: '' };

export default function JobsTab() {
  const { data, error, reload } = useApiList('/company/jobs');
  const [form, setForm] = useState(emptyJob);
  const [editId, setEditId] = useState(null); // null = yeni iş, sayı = düzenlenen işin id'si
  const [message, setMessage] = useState({ type: '', text: '' });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function startEdit(job) {
    setEditId(job.id);
    setForm({ ...emptyJob, ...job, customerName: job.customerName || '', note: job.note || '' });
    setMessage({ type: '', text: '' });
  }

  function cancel() {
    setEditId(null);
    setForm(emptyJob);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    if (form.endDate < form.startDate) {
      setMessage({ type: 'error', text: 'End date cannot be before start date' });
      return;
    }
    try {
      const body = { title: form.title, customerName: form.customerName, startDate: form.startDate, endDate: form.endDate, status: form.status, note: form.note };
      if (editId) await api.put(`/company/jobs/${editId}`, body);
      else await api.post('/company/jobs', body);
      setMessage({ type: 'success', text: editId ? 'Job updated.' : 'Job added.' });
      cancel();
      reload();
    } catch (err) {
      setMessage({ type: 'error', text: formError(err) });
    }
  }

  async function remove(job) {
    if (!window.confirm(`Delete "${job.title}"?`)) return; // yanlışlıkla silmeye karşı onay
    try {
      await api.delete(`/company/jobs/${job.id}`);
      if (editId === job.id) cancel();
      reload();
    } catch (err) {
      setMessage({ type: 'error', text: formError(err) });
    }
  }

  return (
    <>
      <TabTitle title="My Jobs" subtitle="Days with jobs are treated as busy when suggesting appointment dates." />

      {/* İş ekleme / düzenleme formu */}
      <Box component="form" onSubmit={handleSubmit} sx={{ ...itemSx, mb: 2.5, display: 'grid', gap: 1.5 }}>
        <Typography sx={{ fontWeight: 700 }}>{editId ? 'Edit job' : 'New job'}</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
          <TextField size="small" label="Job title" name="title" value={form.title} onChange={handleChange} required inputProps={{ maxLength: 150 }} />
          <TextField size="small" label="Customer" name="customerName" value={form.customerName} onChange={handleChange} inputProps={{ maxLength: 100 }} />
          <TextField size="small" label="Start date" name="startDate" type="date" value={form.startDate} onChange={handleChange} required InputLabelProps={{ shrink: true }} />
          <TextField size="small" label="End date" name="endDate" type="date" value={form.endDate} onChange={handleChange} required InputLabelProps={{ shrink: true }} />
          <TextField size="small" select label="Status" name="status" value={form.status} onChange={handleChange}>
            {Object.entries(jobStatus).map(([k, v]) => <MenuItem key={k} value={k}>{v.label}</MenuItem>)}
          </TextField>
          <TextField size="small" label="Note" name="note" value={form.note} onChange={handleChange} inputProps={{ maxLength: 1000 }} />
        </Box>
        {message.text && <Alert severity={message.type}>{message.text}</Alert>}
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button type="submit" variant="contained">{editId ? 'Save changes' : 'Add job'}</Button>
          {editId && <Button variant="outlined" sx={outlinedSx} onClick={cancel}>Cancel</Button>}
        </Box>
      </Box>

      {error && <LoadError message={error} />}
      {!data && !error && <Loading />}
      {data && data.length === 0 && <Empty text="No jobs yet." />}
      {data && data.map((j) => {
        const st = jobStatus[j.status] || jobStatus.PLANNED;
        return (
          <Box key={j.id} sx={{ ...itemSx, mb: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Box>
              <Typography sx={{ fontWeight: 700 }}>{j.title}</Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: 13 }}>
                {formatDate(j.startDate)} – {formatDate(j.endDate)}{j.customerName ? ` · ${j.customerName}` : ''}
              </Typography>
              {j.note && <Typography sx={{ fontSize: 13, mt: 0.5 }}>{j.note}</Typography>}
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <StatusChip label={st.label} tone={st.tone} />
              <IconButton aria-label={`Edit ${j.title}`} onClick={() => startEdit(j)}><EditOutlinedIcon /></IconButton>
              <IconButton aria-label={`Delete ${j.title}`} onClick={() => remove(j)}><DeleteOutlineIcon /></IconButton>
            </Box>
          </Box>
        );
      })}
    </>
  );
}
