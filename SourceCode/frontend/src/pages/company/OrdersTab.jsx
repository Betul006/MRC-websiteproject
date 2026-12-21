import { useState } from 'react';
import {
  Alert, MenuItem, Select, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
} from '@mui/material';
import api from '../../api';
import { Loading, LoadError } from '../../components/Loading';
import { formatDate, formatPrice, orderStatus } from '../../utils/format';
import { Empty, TabTitle, formError, useApiList } from './shared';

/*
 * SİPARİŞLER sekmesi
 * GET /api/company/orders -> bütün müşterilerin siparişleri
 * PATCH /api/company/orders/{id}/status -> durumu değiştir (Preparing -> Shipped -> Delivered)
 * Burada yapılan değişiklik müşterinin "My Account > My Orders" sayfasında görünür.
 */
export default function OrdersTab({ onChanged }) {
  const { data, error, reload } = useApiList('/company/orders');
  const [message, setMessage] = useState('');

  async function changeStatus(order, status) {
    setMessage('');
    try {
      await api.patch(`/company/orders/${order.id}/status`, { status });
      reload();
      onChanged?.();
    } catch (err) {
      setMessage(formError(err));
    }
  }

  function content() {
    if (error) return <LoadError message={error} />;
    if (!data) return <Loading />;
    if (data.length === 0) return <Empty text="There are no orders yet." />;
    return (
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Order no</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Products</TableCell>
              <TableCell>Total</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((o) => (
              <TableRow key={o.id}>
                <TableCell>{formatDate(o.createdAt)}</TableCell>
                <TableCell>{o.orderNo}</TableCell>
                <TableCell>{o.customerName}</TableCell>
                <TableCell>
                  {o.items.map((i) => `${i.productName}${i.selectedOptions ? ` (${i.selectedOptions})` : ''} · qty ${i.quantity}`).join(', ')}
                </TableCell>
                <TableCell>{formatPrice(o.totalAmount)}</TableCell>
                <TableCell>
                  <Select size="small" value={o.status} onChange={(e) => changeStatus(o, e.target.value)} inputProps={{ 'aria-label': `Status of ${o.orderNo}` }}>
                    {Object.entries(orderStatus).map(([k, v]) => <MenuItem key={k} value={k}>{v.label}</MenuItem>)}
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  }

  return (
    <>
      <TabTitle title="Orders" subtitle="Change the status as you prepare and ship each order." />
      {message && <Alert severity="error" sx={{ mb: 2 }}>{message}</Alert>}
      {content()}
    </>
  );
}
