import { useState } from 'react';
import {
  Alert, Badge, Box, Button, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import api from '../../api';
import StatusChip from '../../components/StatusChip';
import { Loading, LoadError } from '../../components/Loading';
import { formatDate } from '../../utils/format';
import { toggleSx } from '../ShopPage';
import { Empty, TabTitle, formError, itemSx, useApiList } from './shared';

/*
 * MESAJLAR & SORULAR sekmesi (hocanın 4. ve 5. maddesi: "respond to messages", ürün Soru-Cevap)
 * İki bölüm var:
 *  - Product questions: müşterilerin ürün sayfasından sorduğu sorular
 *      GET /api/company/questions, cevap: POST /api/company/questions/{id}/answer
 *      Cevaplanan soru ürün sayfasında herkese görünür.
 *  - Contact messages: İletişim sayfasındaki "Bize yazın" formundan gelen mesajlar
 *      GET /api/company/contact-messages, yanıt: POST /api/company/contact-messages/{id}/reply
 */

// Tek bir soru/mesaj kartı + cevap kutusu (iki bölümde de aynı kalıp kullanılıyor)
function ReplyCard({ title, meta, text, answer, onSend, buttonLabel }) {
  const [value, setValue] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function send() {
    setError('');
    setSending(true);
    try {
      await onSend(value.trim());
      setValue('');
    } catch (err) {
      setError(formError(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <Box sx={{ ...itemSx, mb: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'flex-start' }}>
        <Box>
          <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: 12 }}>{meta}</Typography>
        </Box>
        {answer ? <StatusChip label="Answered" tone="success" /> : <StatusChip label="Waiting" tone="warning" />}
      </Box>
      <Typography sx={{ mt: 1.25, fontSize: 14, whiteSpace: 'pre-wrap' }}>{text}</Typography>

      {answer ? (
        <Typography sx={{ mt: 1.25, fontSize: 14, color: 'primary.main', whiteSpace: 'pre-wrap' }}>MRC: {answer}</Typography>
      ) : (
        <Box sx={{ display: 'flex', gap: 1, mt: 1.5, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
          <TextField
            size="small" fullWidth placeholder="Write your answer..." value={value}
            onChange={(e) => setValue(e.target.value)} inputProps={{ maxLength: 2000, 'aria-label': 'Answer' }}
          />
          <Button variant="contained" disabled={sending || !value.trim()} onClick={send}>{buttonLabel}</Button>
        </Box>
      )}
      {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
    </Box>
  );
}

// Cevaplanmamışlar üstte, sonra en yeniler
function sortWaitingFirst(list, isAnswered) {
  return [...list].sort((a, b) => (isAnswered(a) - isAnswered(b)) || (new Date(b.createdAt) - new Date(a.createdAt)));
}

export default function MessagesTab() {
  const [part, setPart] = useState('questions');
  const questions = useApiList('/company/questions');
  const contacts = useApiList('/company/contact-messages');

  const waitingQ = questions.data?.filter((q) => !q.answered).length || 0;
  const waitingC = contacts.data?.filter((m) => !m.reply).length || 0;

  function content() {
    const src = part === 'questions' ? questions : contacts;
    if (src.error) return <LoadError message={src.error} />;
    if (!src.data) return <Loading />;

    if (part === 'questions') {
      if (src.data.length === 0) return <Empty text="No product questions yet." />;
      return sortWaitingFirst(src.data, (q) => q.answered).map((q) => (
        <ReplyCard
          key={q.id}
          title={q.productName}
          meta={`${q.customerName} · ${formatDate(q.createdAt)}`}
          text={q.question}
          answer={q.answer}
          buttonLabel="Answer"
          onSend={async (answer) => { await api.post(`/company/questions/${q.id}/answer`, { answer }); await questions.reload(); }}
        />
      ));
    }

    if (src.data.length === 0) return <Empty text="No contact messages yet." />;
    return sortWaitingFirst(src.data, (m) => !!m.reply).map((m) => (
      <ReplyCard
        key={m.id}
        title={m.fullName}
        meta={`${m.email} · ${formatDate(m.createdAt)}`}
        text={m.message}
        answer={m.reply}
        buttonLabel="Reply"
        onSend={async (reply) => { await api.post(`/company/contact-messages/${m.id}/reply`, { reply }); await contacts.reload(); }}
      />
    ));
  }

  return (
    <>
      <TabTitle title="Messages & Questions" subtitle="Answer product questions and messages from the contact form." />
      <ToggleButtonGroup exclusive value={part} onChange={(_, v) => v && setPart(v)} sx={{ ...toggleSx, mb: 2.5, flexWrap: 'wrap' }}>
        <ToggleButton value="questions">
          <Badge badgeContent={waitingQ} color="error" sx={{ pr: waitingQ ? 1.5 : 0 }}>Product questions</Badge>
        </ToggleButton>
        <ToggleButton value="contacts">
          <Badge badgeContent={waitingC} color="error" sx={{ pr: waitingC ? 1.5 : 0 }}>Contact messages</Badge>
        </ToggleButton>
      </ToggleButtonGroup>
      {content()}
    </>
  );
}
