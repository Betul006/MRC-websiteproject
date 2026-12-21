import { Navigate, useLocation } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from './AuthContext';

/*
 * Sayfa koruması: giriş yapılmamışsa Giriş sayfasına yönlendirir.
 * role verilmişse (örn. "COMPANY") sadece o roldeki kullanıcı girebilir.
 * NOT: Bu koruma kullanıcı deneyimi içindir. Asıl güvenlik backend'de (SecurityConfig):
 * biri bu kontrolü atlatsa bile şirket API'leri 403 döndürür.
 */
export default function RequireRole({ role, children }) {
  const { user, me, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }
  if (!user || !me) {
    // Girişten sonra kaldığı sayfaya dönebilmesi için bulunduğu adresi (?custom=1 gibi kısmıyla) saklıyoruz
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (role && me.role !== role) {
    return <Navigate to="/" replace />;
  }
  return children;
}
