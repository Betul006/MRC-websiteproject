import { useCallback, useEffect, useState } from 'react';
import { Box, List, ListItemButton, ListItemIcon, ListItemText, Paper, Typography } from '@mui/material';
import AddBoxOutlinedIcon from '@mui/icons-material/AddBoxOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import WorkOutlineIcon from '@mui/icons-material/WorkOutlined';
import PhotoLibraryOutlinedIcon from '@mui/icons-material/PhotoLibraryOutlined';
import SellOutlinedIcon from '@mui/icons-material/SellOutlined';
import PageHeader from '../components/PageHeader';
import api from '../api';
import { useAuth } from '../auth/AuthContext';
import { colors } from '../theme';
import AddProductTab from './company/AddProductTab';
import StockTab from './company/StockTab';
import OrdersTab from './company/OrdersTab';
import MessagesTab from './company/MessagesTab';
import AppointmentsTab from './company/AppointmentsTab';
import OffersTab from './company/OffersTab';
import JobsTab from './company/JobsTab';
import ProjectsTab from './company/ProjectsTab';
import PriceRangesTab from './company/PriceRangesTab';

/*
 * ŞİRKET PANELİ (hocanın 5. maddesi: admin sayfası ve sekmeleri)
 * Bu sayfaya App.jsx'te RequireRole role="COMPANY" ile sadece şirket hesabı girebilir.
 * Asıl koruma backend'de: /api/company/** adreslerine müşteri token'ı ile istek atılırsa 403 döner.
 *
 * Yapı: üstte 4 özet kartı, solda sekme menüsü, sağda seçili sekmenin içeriği.
 * Her sekme ayrı bir dosyada (pages/company klasörü), böylece kod okunaklı kalıyor.
 */
const tabs = [
  { key: 'add', label: 'Add Product', icon: <AddBoxOutlinedIcon />, Component: AddProductTab },
  { key: 'stock', label: 'Update Stock', icon: <Inventory2OutlinedIcon />, Component: StockTab },
  { key: 'orders', label: 'Orders', icon: <ReceiptLongOutlinedIcon />, Component: OrdersTab },
  { key: 'messages', label: 'Messages & Questions', icon: <ForumOutlinedIcon />, Component: MessagesTab },
  { key: 'appointments', label: 'Appointments', icon: <EventOutlinedIcon />, Component: AppointmentsTab },
  { key: 'offers', label: 'Offers', icon: <HandshakeOutlinedIcon />, Component: OffersTab },
  { key: 'jobs', label: 'My Jobs', icon: <WorkOutlineIcon />, Component: JobsTab },
  { key: 'projects', label: 'Projects', icon: <PhotoLibraryOutlinedIcon />, Component: ProjectsTab },
  { key: 'prices', label: 'Price Ranges', icon: <SellOutlinedIcon />, Component: PriceRangesTab },
];

// Üstteki özet kartı: büyük sayı + açıklama. Tıklanınca ilgili sekme açılır.
function StatCard({ value, label, onClick }) {
  return (
    <Paper component="button" onClick={onClick} sx={{ p: 2.5, textAlign: 'left', cursor: 'pointer', color: 'text.primary', font: 'inherit', '&:hover': { borderColor: 'primary.main' } }}>
      <Typography sx={{ fontSize: 30, fontWeight: 800, color: 'primary.main', lineHeight: 1.1 }}>{value ?? '–'}</Typography>
      <Typography sx={{ color: 'text.secondary', fontSize: 13, mt: 0.5 }}>{label}</Typography>
    </Paper>
  );
}

export default function CompanyPage() {
  const { me } = useAuth();
  const [active, setActive] = useState('add');
  const [stats, setStats] = useState(null);

  // Özet kartlarının verisi: GET /api/company/stats
  const loadStats = useCallback(() => {
    api.get('/company/stats').then((res) => setStats(res.data)).catch(() => setStats(null));
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  const current = tabs.find((t) => t.key === active);
  const ActiveTab = current.Component;

  return (
    <>
      <PageHeader crumb="COMPANY PANEL / MRC" title="Company Panel" subtitle={`Welcome, ${me?.fullName || 'MRC'}. Manage products, requests and projects.`} />

      {/* 4 özet kartı */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
        <StatCard value={stats?.newOrders} label="New orders (last 7 days)" onClick={() => setActive('orders')} />
        <StatCard value={stats?.pendingAppointments} label="Appointments awaiting approval" onClick={() => setActive('appointments')} />
        <StatCard value={stats?.pendingOffers} label="Offers awaiting reply" onClick={() => setActive('offers')} />
        <StatCard value={stats?.lowStock} label="Low stock products" onClick={() => setActive('stock')} />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '240px 1fr' }, gap: 3, alignItems: 'start', mb: 6 }}>
        {/* Sol menü (telefonda üstte görünür) */}
        <Paper component="nav" aria-label="Company panel sections" sx={{ p: 1, position: { md: 'sticky' }, top: { md: 16 } }}>
          <List disablePadding>
            {tabs.map((t) => (
              <ListItemButton
                key={t.key}
                selected={t.key === active}
                onClick={() => setActive(t.key)}
                sx={{
                  borderRadius: 2, mb: 0.25,
                  '&.Mui-selected, &.Mui-selected:hover': { bgcolor: 'primary.main', color: colors.bg },
                  '&.Mui-selected .MuiListItemIcon-root': { color: colors.bg },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: 'text.secondary' }}>{t.icon}</ListItemIcon>
                <ListItemText primary={t.label} primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }} />
              </ListItemButton>
            ))}
          </List>
        </Paper>

        {/* Seçili sekmenin içeriği. key değişince sekme sıfırdan yüklenir. */}
        <Paper sx={{ p: { xs: 2, sm: 3 }, minWidth: 0 }}>
          <ActiveTab key={active} onChanged={loadStats} />
        </Paper>
      </Box>
    </>
  );
}
