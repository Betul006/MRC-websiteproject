import { Fragment, useEffect, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import {
  Button, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import PageHeader from '../components/PageHeader';
import StatusChip from '../components/StatusChip';
import { Loading, LoadError } from '../components/Loading';
import api, { errorMessage } from '../api';
import { toggleSx } from './ShopPage';
import {
  appointmentStatus, appointmentType, formatDate, formatDateTime, formatPrice, meetingMode, offerStatus, orderStatus,
} from '../utils/format';
import { colors } from '../theme';

/*
 * HESABIM: Siparişlerim (İŞLEM GEÇMİŞİ, hocanın 3. maddesi), Randevularım, Tekliflerim, Sorularım.
 * Her sekme kendi verisini backend'den çeker; backend sadece GİRİŞ YAPAN kullanıcının kayıtlarını döndürür.
 */
const tabs = {
  orders: { label: 'My Orders', url: '/orders/my' },
  appointments: { label: 'My Appointments', url: '/appointments/my' },
  offers: { label: 'My Offers', url: '/offers/my' },
  questions: { label: 'My Questions', url: '/questions/my' },
};

function Empty({ text }) {
  return <Typography color="text.secondary" sx={{ py: 2 }}>{text}</Typography>;
}

function OrdersTable({ rows }) {
  const [openId, setOpenId] = useState(null);
  if (rows.length === 0) return <Empty text="You have no orders yet." />;
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Date</TableCell>
            <TableCell>Products</TableCell>
            <TableCell>Total</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Details</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((o) => {
            const st = orderStatus[o.status] || { label: o.status, tone: 'warning' };
            const isOpen = openId === o.id;
            return (
              <Fragment key={o.id}>
                <TableRow>
                  <TableCell>{formatDate(o.createdAt)}</TableCell>
                  <TableCell>{o.items.map((i) => `${i.productName} · qty ${i.quantity}`).join(', ')}</TableCell>
                  <TableCell>{formatPrice(o.totalAmount)}</TableCell>
                  <TableCell><StatusChip label={st.label} tone={st.tone} /></TableCell>
                  <TableCell align="right">
                    <IconButton
                      aria-label={isOpen ? 'Hide details' : 'Show details'}
                      onClick={() => setOpenId(isOpen ? null : o.id)}
                      sx={{ border: `1px solid ${colors.cardBorder}` }}
                    >
                      {isOpen ? <RemoveIcon fontSize="small" /> : <AddIcon fontSize="small" />}
                    </IconButton>
                  </TableCell>
                </TableRow>
                {isOpen && (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ color: 'text.secondary', fontSize: 13 }}>
                      Order no: {o.orderNo}
                      {o.items.map((i, idx) => (
                        <div key={idx}>
                          {i.productName}{i.selectedOptions ? ` (${i.selectedOptions})` : ''} · qty {i.quantity} · {formatPrice(i.lineTotal)}
                        </div>
                      ))}
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

// Randevular, teklifler ve sorular için ortak satır görünümü: solda metin, sağda durum
function ListRow({ text, chip }) {
  return (
    <div className="list-row">
      <Typography sx={{ fontSize: 14 }}>{text}</Typography>
      {chip}
    </div>
  );
}

export default function AccountPage() {
  const location = useLocation();
  // Başka sayfadan belirli bir sekmeyle gelinebilir (örn. randevu sonrası "See my appointments")
  const [tab, setTab] = useState(tabs[location.state?.tab] ? location.state.tab : 'orders');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    setError('');
    api.get(tabs[tab].url)
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, [tab]);

  function renderContent() {
    if (error) return <LoadError message={error} />;
    if (!data) return <Loading />;
    if (tab === 'orders') return <OrdersTable rows={data} />;
    if (tab === 'appointments') {
      if (data.length === 0) return <Empty text="You have no appointments yet." />;
      return data.map((a) => {
        const st = appointmentStatus[a.status];
        return <ListRow key={a.id} text={`${formatDateTime(a.dateTime)} · ${appointmentType[a.type]} · ${meetingMode[a.mode]}`} chip={<StatusChip label={st.label} tone={st.tone} />} />;
      });
    }
    if (tab === 'offers') {
      if (data.length === 0) return <Empty text="You have no offers yet." />;
      return data.map((o) => {
        const st = offerStatus[o.status];
        return <ListRow key={o.id} text={`${o.serviceName} · Your offer: ${formatPrice(o.customerPrice)}${o.agreedPrice ? ` · Agreed: ${formatPrice(o.agreedPrice)}` : ''}`} chip={<StatusChip label={st.label} tone={st.tone} />} />;
      });
    }
    // Sorularım
    if (data.length === 0) return <Empty text="You have not asked any questions yet." />;
    return data.map((q) => (
      <div key={q.id}>
        <ListRow
          text={`${q.productName} · ${q.question}`}
          chip={q.answered ? <StatusChip label="Answered" tone="success" /> : <StatusChip label="Awaiting answer" tone="warning" />}
        />
        {q.answered && <Typography sx={{ fontSize: 13, color: 'text.secondary', py: 1 }}>MRC answer: {q.answer}</Typography>}
      </div>
    ));
  }

  return (
    <>
      <PageHeader crumb="CUSTOMER AREA / MRC" title="My Account" subtitle="Track your orders, appointments, offers and questions." />

      <ToggleButtonGroup exclusive value={tab} onChange={(_, v) => v && setTab(v)} sx={{ ...toggleSx, mb: 2, flexWrap: 'wrap' }}>
        {Object.entries(tabs).map(([k, v]) => <ToggleButton key={k} value={k}>{v.label}</ToggleButton>)}
      </ToggleButtonGroup>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h3" component="h2" sx={{ mb: 2 }}>{tabs[tab].label}</Typography>
        {renderContent()}
        {tab === 'offers' && (
          <Button variant="outlined" color="inherit" component={RouterLink} to="/offer" sx={{ mt: 2, borderColor: colors.cardBorder }}>
            Open offer negotiation
          </Button>
        )}
        {tab === 'questions' && (
          <Button variant="outlined" color="inherit" component={RouterLink} to="/shop" sx={{ mt: 2, borderColor: colors.cardBorder }}>
            Go to products
          </Button>
        )}
      </Paper>

      {/* Figma: Hızlı işlemler çubuğu */}
      <Paper sx={{ p: 2, mt: 2, display: 'flex', gap: 3, flexWrap: 'wrap', alignItems: 'center', bgcolor: '#2a201b' }}>
        <Typography sx={{ color: 'primary.main', fontWeight: 700, fontSize: 14 }}>Quick actions</Typography>
        {[['/shop', 'Shop'], ['/appointment', 'Book Appointment'], ['/offer', 'Make an Offer'], ['/assistant', 'AI Assistant']].map(([to, label]) => (
          <RouterLink key={to} to={to} className="quick-link">
            {label}
          </RouterLink>
        ))}
      </Paper>
    </>
  );
}
