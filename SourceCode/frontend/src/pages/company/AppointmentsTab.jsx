import { useState } from 'react';
import { Alert, Box, Button, Typography } from '@mui/material';
import api from '../../api';
import StatusChip from '../../components/StatusChip';
import { Loading, LoadError } from '../../components/Loading';
import { appointmentStatus, appointmentType, formatDateTime, meetingMode } from '../../utils/format';
import { Empty, TabTitle, formError, itemSx, outlinedSx, useApiList } from './shared';

/*
 * RANDEVULAR sekmesi: müşterilerin randevu talepleri şirket onaylayana kadar "Awaiting approval" kalır.
 * GET  /api/company/appointments
 * POST /api/company/appointments/{id}/approve  ya da  /reject
 * Backend, aynı saatte zaten onaylı bir randevu varsa ikinci onayı reddeder.
 */
export default function AppointmentsTab({ onChanged }) {
  const { data, error, reload } = useApiList('/company/appointments');
  const [message, setMessage] = useState('');

  async function decide(id, action) {
    setMessage('');
    try {
      await api.post(`/company/appointments/${id}/${action}`);
      await reload();
      onChanged?.(); // "bekleyen randevu" kartı güncellensin
    } catch (err) {
      setMessage(formError(err));
    }
  }

  function content() {
    if (error) return <LoadError message={error} />;
    if (!data) return <Loading />;
    if (data.length === 0) return <Empty text="There are no appointment requests yet." />;
    // Bekleyenler üstte
    const sorted = [...data].sort((a, b) => (a.status !== 'PENDING') - (b.status !== 'PENDING'));
    return sorted.map((a) => {
      const st = appointmentStatus[a.status];
      return (
        <Box key={a.id} sx={{ ...itemSx, mb: 1.5, display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <Box>
            <Typography sx={{ fontWeight: 700 }}>{formatDateTime(a.dateTime)}</Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>
              {a.customerName} · {appointmentType[a.type]} · {meetingMode[a.mode]}
            </Typography>
            {a.note && <Typography sx={{ fontSize: 13, mt: 0.75 }}>Note: {a.note}</Typography>}
          </Box>
          {a.status === 'PENDING' ? (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button variant="contained" onClick={() => decide(a.id, 'approve')}>Approve</Button>
              <Button variant="outlined" sx={outlinedSx} onClick={() => decide(a.id, 'reject')}>Reject</Button>
            </Box>
          ) : (
            <StatusChip label={st.label} tone={st.tone} />
          )}
        </Box>
      );
    });
  }

  return (
    <>
      <TabTitle title="Appointments" subtitle="Approve or reject appointment requests from customers." />
      {message && <Alert severity="error" sx={{ mb: 2 }}>{message}</Alert>}
      {content()}
    </>
  );
}
