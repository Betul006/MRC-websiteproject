import { useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import {
  Alert, Box, Button, CircularProgress, IconButton, MenuItem, Paper, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PageHeader from '../components/PageHeader';
import StatusChip from '../components/StatusChip';
import api, { formError } from '../api';
import { appointmentType, formatDate, meetingMode, toIsoDate } from '../utils/format';
import { toggleSx } from './ShopPage';
import { colors } from '../theme';

/*
 * RANDEVU AL + AI TARİH ÖNERİSİ (Figma: "Randevu AI", "Randevu · Öneriler", "Onay bekliyor")
 *
 * Akış:
 * 1) Müşteri takvimden gün seçer -> GET /api/appointments/slots?date=... o günün BOŞ saatlerini getirir.
 * 2) Ya da ihtiyacını yazıp "Suggest a date with AI"ya basar -> POST /api/appointments/suggest
 *    Backend boş saatleri bulur, Groq yapay zekası aralarından 3 tane seçip kısa açıklama yazar.
 *    /appointment?custom=1 ile gelinirse (Mağaza > "Design your own"): tür "Design meeting" seçili gelir
 *    ve açıklama kutusu "tasarımını anlat" olur. Emin olmayan müşteri için AI asistan linki var.
 * 3) "Send appointment request" -> POST /api/appointments. Randevu "Awaiting approval" durumunda oluşur,
 *    şirket panelden onaylar ya da reddeder.
 */
const TIMES = ['10:00', '11:30', '14:00', '16:00']; // backend'deki sabit saatlerle aynı
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MAX_DAYS_AHEAD = 90;

// Takvimde gösterilecek 42 gün (6 hafta). Hafta Pazartesi başlar.
function calendarDays(year, month) {
  const first = new Date(year, month, 1);
  const shift = (first.getDay() + 6) % 7; // Pazar=0 olan JS gününü Pazartesi=0'a çevir
  return Array.from({ length: 42 }, (_, i) => new Date(year, month, 1 - shift + i));
}

// Seçilemeyen günler: geçmiş, Pazar ve 90 günden sonrası
function isDisabled(day) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const last = new Date(today);
  last.setDate(last.getDate() + MAX_DAYS_AHEAD);
  return day < today || day > last || day.getDay() === 0;
}

// "2026-12-16T14:00:00" -> { date: Date, time: "14:00" }
function parseDateTime(value) {
  const [d, t] = value.split('T');
  const [y, m, day] = d.split('-').map(Number);
  return { date: new Date(y, m - 1, day), time: t.slice(0, 5) };
}

const dayBtnSx = (selected) => ({
  minWidth: 0, height: 34, borderRadius: 1.5, fontSize: 13, fontWeight: 600,
  bgcolor: selected ? 'primary.main' : colors.input, color: selected ? colors.bg : 'text.primary',
  '&:hover': { bgcolor: selected ? 'primary.main' : colors.cardBorder },
  '&.Mui-disabled': { color: '#5c4f46', bgcolor: 'transparent' },
});

export default function AppointmentPage() {
  const [searchParams] = useSearchParams();
  const custom = searchParams.get('custom') === '1'; // özel tasarım mobilya için mi geldi
  const now = new Date();
  const [view, setView] = useState({ year: now.getFullYear(), month: now.getMonth() }); // takvimde görünen ay
  const [date, setDate] = useState(null);       // seçilen gün
  const [freeTimes, setFreeTimes] = useState([]); // o günün boş saatleri
  const [time, setTime] = useState('');
  const [loadingTimes, setLoadingTimes] = useState(false);

  const [type, setType] = useState('DESIGN_MEETING');
  const [mode, setMode] = useState('ONLINE');
  const [need, setNeed] = useState('');

  const [suggestions, setSuggestions] = useState(null);
  const [suggesting, setSuggesting] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null); // oluşan randevu (başarı ekranı için)

  // Gün seçilince o günün boş saatlerini backend'den al
  async function selectDate(day, presetTime = '') {
    setDate(day);
    setTime(presetTime);
    setError('');
    setLoadingTimes(true);
    try {
      const res = await api.get('/appointments/slots', { params: { date: toIsoDate(day) } });
      setFreeTimes(res.data);
    } catch (err) {
      setFreeTimes([]);
      setError(formError(err));
    } finally {
      setLoadingTimes(false);
    }
  }

  function changeMonth(step) {
    const d = new Date(view.year, view.month + step, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() });
  }

  async function askAi() {
    setSuggesting(true);
    setError('');
    try {
      const res = await api.post('/appointments/suggest', { type, mode, need });
      setSuggestions(res.data);
    } catch (err) {
      setError(formError(err));
    } finally {
      setSuggesting(false);
    }
  }

  // Öneri kartındaki "Choose this date": takvimi o aya götür, günü ve saati seç
  function chooseSuggestion(s) {
    const { date: d, time: t } = parseDateTime(s.dateTime);
    setView({ year: d.getFullYear(), month: d.getMonth() });
    selectDate(d, t);
  }

  async function sendRequest() {
    setError('');
    if (!date || !time) {
      setError('Please choose a date and a time first.');
      return;
    }
    setSending(true);
    try {
      const res = await api.post('/appointments', {
        type, mode, note: need, dateTime: `${toIsoDate(date)}T${time}:00`,
      });
      setDone(res.data);
    } catch (err) {
      setError(formError(err));
      if (date) selectDate(date); // saat bu arada dolmuş olabilir, listeyi yenile
    } finally {
      setSending(false);
    }
  }

  // ---- Başarı ekranı (Figma: "Randevu talebiniz alındı") ----
  if (done) {
    const { date: d, time: t } = parseDateTime(done.dateTime);
    return (
      <>
        <PageHeader crumb="SERVICES / PLANNING" title="Your appointment request was received" subtitle="We will update the status once the company reviews your request." />
        <Paper sx={{ p: 3, mb: 6 }}>
          <StatusChip label="Awaiting approval" tone="warning" />
          <Typography variant="h3" component="h2" sx={{ mt: 1.5, mb: 1.5 }}>{appointmentType[done.type]}</Typography>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
            <Typography>Date</Typography><Typography color="text.secondary">{formatDate(d)} · {t}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5, mb: 2 }}>
            <Typography>Meeting</Typography><Typography color="text.secondary">{meetingMode[done.mode]}</Typography>
          </Box>
          <Button variant="contained" component={RouterLink} to="/account" state={{ tab: 'appointments' }}>See my appointments</Button>
        </Paper>
      </>
    );
  }

  const days = calendarDays(view.year, view.month);
  const monthLabel = new Date(view.year, view.month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const canGoBack = view.year > now.getFullYear() || view.month > now.getMonth();

  return (
    <>
      <PageHeader
        crumb="SERVICES / PLANNING"
        title={custom ? 'Custom Furniture Meeting' : 'Book Appointment'}
        subtitle={custom ? 'Describe the furniture you have in mind and pick a date to talk about it.' : 'Pick a date and time, or get a suggestion based on your needs.'}
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3, alignItems: 'start' }}>
        {/* SOL: takvim + saatler */}
        <Box>
          <Paper sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography variant="h3" component="h2">{monthLabel}</Typography>
              <Box>
                <IconButton aria-label="Previous month" onClick={() => changeMonth(-1)} disabled={!canGoBack}><ChevronLeftIcon /></IconButton>
                <IconButton aria-label="Next month" onClick={() => changeMonth(1)}><ChevronRightIcon /></IconButton>
              </Box>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.75 }}>
              {WEEKDAYS.map((w) => (
                <Typography key={w} sx={{ textAlign: 'center', fontSize: 12, color: 'text.secondary', py: 0.5 }}>{w}</Typography>
              ))}
              {days.map((d) => {
                const selected = date && toIsoDate(d) === toIsoDate(date);
                const otherMonth = d.getMonth() !== view.month;
                return (
                  <Button
                    key={d.toISOString()}
                    onClick={() => selectDate(d)}
                    disabled={isDisabled(d)}
                    aria-label={formatDate(d)}
                    aria-pressed={!!selected}
                    sx={{ ...dayBtnSx(selected), opacity: otherMonth ? 0.45 : 1 }}
                  >
                    {d.getDate()}
                  </Button>
                );
              })}
            </Box>
          </Paper>

          <Typography sx={{ fontWeight: 700, fontSize: 14, mt: 2.5, mb: 1 }}>Available times</Typography>
          {!date && <Typography color="text.secondary" sx={{ fontSize: 14 }}>Choose a day on the calendar.</Typography>}
          {date && loadingTimes && <CircularProgress size={22} />}
          {date && !loadingTimes && (
            <>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {TIMES.map((t) => {
                  const free = freeTimes.includes(t);
                  return (
                    <Button
                      key={t}
                      disabled={!free}
                      onClick={() => setTime(t)}
                      variant={time === t ? 'contained' : 'outlined'}
                      aria-pressed={time === t}
                      sx={time === t ? undefined : { borderColor: colors.cardBorder, color: 'text.primary', textDecoration: free ? 'none' : 'line-through' }}
                    >
                      {t}
                    </Button>
                  );
                })}
              </Box>
              {freeTimes.length === 0 && <Typography color="text.secondary" sx={{ fontSize: 13, mt: 1 }}>This day is full, please choose another day.</Typography>}
              {time && <Typography sx={{ color: 'primary.main', fontSize: 14, mt: 1.25 }}>{formatDate(date)} · {time}</Typography>}
            </>
          )}
        </Box>

        {/* SAĞ: randevu bilgileri */}
        <Paper sx={{ p: 2.5, display: 'grid', gap: 2 }}>
          <Box>
            <TextField select fullWidth size="small" label="Appointment type" value={type} onChange={(e) => setType(e.target.value)}>
              {Object.entries(appointmentType).map(([k, v]) => <MenuItem key={k} value={k}>{v}</MenuItem>)}
            </TextField>
            <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.75 }}>Home measurement · Design meeting · Fair stand meeting</Typography>
          </Box>
          <ToggleButtonGroup exclusive value={mode} onChange={(_, v) => v && setMode(v)} sx={toggleSx}>
            <ToggleButton value="ONLINE">Online</ToggleButton>
            <ToggleButton value="IN_PERSON">In person</ToggleButton>
          </ToggleButtonGroup>
          <TextField
            label={custom ? 'Describe your design' : 'Describe your need'} multiline minRows={custom ? 5 : 3}
            value={need} onChange={(e) => setNeed(e.target.value)} inputProps={{ maxLength: 500 }}
            placeholder={custom
              ? 'Type of furniture, size, material, color... e.g. a 2 m oak bookshelf with closed bottom drawers.'
              : 'I am thinking of custom-size furniture for my living room.'}
          />
          {custom && (
            <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: -1 }}>
              Not sure how to describe it?{' '}
              <RouterLink to="/assistant" style={{ color: colors.peach }}>Tell our AI assistant</RouterLink>
            </Typography>
          )}
          {error && <Alert severity="error">{error}</Alert>}
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button variant="outlined" onClick={askAi} disabled={suggesting} sx={{ borderColor: colors.cardBorder, color: 'text.primary' }}>
              {suggesting ? 'Thinking...' : 'Suggest a date with AI'}
            </Button>
            <Button variant="contained" onClick={sendRequest} disabled={sending}>
              {sending ? 'Sending...' : 'Send appointment request'}
            </Button>
          </Box>
        </Paper>
      </Box>

      {/* AI önerileri (Figma: "Önerilen üç tarih") */}
      {suggestions && (
        <>
          <Typography variant="h3" component="h2" sx={{ mt: 4, mb: 1.5 }}>Three suggested dates</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
            {suggestions.map((s) => {
              const { date: d, time: t } = parseDateTime(s.dateTime);
              return (
                <Paper key={s.dateTime} sx={{ p: 2 }}>
                  <Typography sx={{ color: 'primary.main', fontWeight: 700 }}>
                    {d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} · {t}
                  </Typography>
                  <Typography sx={{ fontSize: 13, color: 'text.secondary', my: 1 }}>{s.reason}</Typography>
                  <Button size="small" variant="outlined" onClick={() => chooseSuggestion(s)} sx={{ borderColor: colors.cardBorder, color: 'text.primary' }}>
                    Choose this date
                  </Button>
                </Paper>
              );
            })}
          </Box>
        </>
      )}

      <Button component={RouterLink} to="/account" color="inherit" sx={{ mt: 3, mb: 6, bgcolor: colors.card }}>← Back to my account</Button>
    </>
  );
}
