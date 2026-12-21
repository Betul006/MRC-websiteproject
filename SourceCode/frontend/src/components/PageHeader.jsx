import { Typography } from '@mui/material';

/*
 * Figma'daki sayfa başlığı kalıbı:
 * küçük şeftali renkli yol bilgisi (örn. "MAĞAZA / MOBİLYA") + büyük başlık + açıklama
 */
export default function PageHeader({ crumb, title, subtitle, children }) {
  return (
    <div className="page-header">
      <div>
        {crumb && (
          <Typography sx={{ color: 'primary.main', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', mb: 1.5 }}>
            {crumb}
          </Typography>
        )}
        <Typography variant="h1" component="h1">{title}</Typography>
        {subtitle && <Typography sx={{ color: 'text.secondary', mt: 1.5 }}>{subtitle}</Typography>}
      </div>
      {children}
    </div>
  );
}
