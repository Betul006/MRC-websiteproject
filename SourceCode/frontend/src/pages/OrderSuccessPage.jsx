import { Link as RouterLink, Navigate, useLocation } from 'react-router-dom';
import { Button, Paper, Typography } from '@mui/material';
import PageHeader from '../components/PageHeader';
import StatusChip from '../components/StatusChip';
import { SummaryRows } from './CartPage';
import { formatPrice } from '../utils/format';

// "Demo ödeme tamamlandı" sayfası: backend'in oluşturduğu siparişi gösterir
export default function OrderSuccessPage() {
  const { state } = useLocation();
  const order = state?.order;
  if (!order) return <Navigate to="/account" replace />; // sayfa yenilenirse sipariş bilgisi yok

  return (
    <>
      <PageHeader crumb="SHOP / ORDER" title="Demo payment completed" subtitle="This is a demo transaction. Your card was not charged." />
      <div className="two-col">
        <Paper sx={{ p: 3 }}>
          <Typography variant="h3" component="h2" sx={{ mb: 2 }}>Order summary · {order.orderNo}</Typography>
          {order.items.map((i, idx) => (
            <div key={idx} className="order-line">
              <Typography sx={{ fontWeight: 600 }}>{i.productName}</Typography>
              <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                {[i.selectedOptions, `qty ${i.quantity}`].filter(Boolean).join(' · ')} — {formatPrice(i.lineTotal)}
              </Typography>
            </div>
          ))}
          {/* Toplam SUNUCUNUN hesapladığı tutardır */}
          <SummaryRows subtotal={order.totalAmount} />
        </Paper>
        <Paper sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'flex-start' }}>
          <StatusChip label="Demo payment successful" tone="success" />
          <Typography variant="h3" component="h2">Thank you!</Typography>
          <Button variant="contained" component={RouterLink} to="/account">View my orders</Button>
        </Paper>
      </div>
    </>
  );
}
