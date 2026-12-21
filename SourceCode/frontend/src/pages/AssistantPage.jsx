import { useEffect, useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import PageHeader from '../components/PageHeader';
import StatusChip from '../components/StatusChip';
import api, { formError } from '../api';
import { colors } from '../theme';

/*
 * AI ASİSTAN (Figma: "AI Asistan")
 * Müşteri ihtiyacını yazar, asistan mağazadaki gerçek ürün ve hizmetlerden öneri yapar.
 * Her gönderimde sohbetin son 12 mesajı POST /api/assistant ile backend'e gider.
 * Backend cevap metnini ve öneri butonlarını (links) döndürür, örn. "View Linea Table" -> /product/1
 * NOT: Groq API anahtarı tarayıcıya hiç gelmez, istek her zaman bizim backend'imiz üzerinden gider.
 */
const greeting = {
  role: 'assistant',
  text: 'Hi! I am the MRC Assistant. Tell me what you need, for example a table for four or a small fair stand, and I will suggest products and services.',
  links: [],
};

function Bubble({ msg }) {
  const mine = msg.role === 'user';
  return (
    <Box sx={{ border: `1px solid ${colors.cardBorder}`, borderRadius: 2.5, p: 2, bgcolor: mine ? colors.input : colors.card }}>
      <Typography sx={{ fontSize: 12, color: mine ? 'text.secondary' : 'primary.main', fontWeight: 600 }}>
        {mine ? 'You' : 'MRC Assistant'}
      </Typography>
      <Typography sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}>{msg.text}</Typography>
      {msg.links?.length > 0 && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1.5 }}>
          {msg.links.map((l) => (
            <Button key={l.to} size="small" variant="outlined" component={RouterLink} to={l.to}
              sx={{ borderColor: colors.cardBorder, color: 'text.primary' }}>
              {l.label}
            </Button>
          ))}
        </Box>
      )}
    </Box>
  );
}

export default function AssistantPage() {
  const [messages, setMessages] = useState([greeting]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);

  // Yeni mesaj gelince sohbetin en altına kaydır
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, busy]);

  async function send(e) {
    e.preventDefault();
    const value = text.trim();
    if (!value || busy) return;
    const next = [...messages, { role: 'user', text: value }];
    setMessages(next);
    setText('');
    setError('');
    setBusy(true);
    try {
      // Karşılama mesajı (ilk mesaj) gönderilmez, sadece gerçek sohbet. En fazla son 12 mesaj.
      const history = next.slice(1).slice(-12).map((m) => ({ role: m.role, text: m.text }));
      const res = await api.post('/assistant', { messages: history });
      setMessages([...next, { role: 'assistant', text: res.data.reply, links: res.data.links }]);
    } catch (err) {
      setError(formError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader crumb="MRC GUIDE / CHAT" title="AI Assistant" subtitle="Describe your need and see product and service suggestions." />

      <Paper sx={{ p: { xs: 2, md: 3 }, mb: 6 }}>
        <Box sx={{ mb: 2 }}><StatusChip label="Chat" tone="info" /></Box>
        <Box sx={{ display: 'grid', gap: 1.5, maxHeight: 460, overflowY: 'auto', pr: 0.5 }} aria-live="polite">
          {messages.map((m, i) => <Bubble key={i} msg={m} />)}
          {busy && <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>MRC Assistant is typing...</Typography>}
          <div ref={endRef} />
        </Box>

        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={send} sx={{ mt: 2.5, display: 'grid', gap: 1.5 }}>
          <TextField
            label="Your message" value={text} onChange={(e) => setText(e.target.value)}
            placeholder="Add details about size or budget..." inputProps={{ maxLength: 1000 }}
          />
          <Box><Button type="submit" variant="contained" disabled={busy || !text.trim()}>Send</Button></Box>
        </Box>
      </Paper>
    </>
  );
}
