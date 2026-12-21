import { Alert, CircularProgress } from '@mui/material';

// Veri yüklenirken dönen gösterge (kullanıcıya geri bildirim: UI/UX)
export function Loading() {
  return (
    <div className="loading">
      <CircularProgress />
    </div>
  );
}

// Veri yüklenemezse gösterilen hata kutusu
export function LoadError({ message }) {
  return <Alert severity="error" sx={{ my: 2 }}>{message}</Alert>;
}
