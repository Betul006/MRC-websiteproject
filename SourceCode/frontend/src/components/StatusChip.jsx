import { Box } from '@mui/material';

/*
 * Figma'daki küçük durum etiketleri: "Stokta" (yeşil), "Hazırlanıyor" (turuncu-kahve), "Tükendi" (kırmızı).
 * Renk tek başına anlam taşımasın diye her zaman yazıyla birlikte gösterilir (erişilebilirlik).
 */
const tones = {
  success: { bg: '#1f3a28', fg: '#8fd19e' },
  warning: { bg: '#3d2a1e', fg: '#f4a77b' },
  error: { bg: '#3d1f1f', fg: '#f08a8a' },
  info: { bg: '#1e2c3d', fg: '#8fb8f0' },
};

export default function StatusChip({ label, tone = 'warning' }) {
  const t = tones[tone] || tones.warning;
  return (
    <Box component="span" sx={{ display: 'inline-block', bgcolor: t.bg, color: t.fg, fontSize: 12, fontWeight: 700, px: 1.25, py: 0.5, borderRadius: 1.5, whiteSpace: 'nowrap' }}>
      {label}
    </Box>
  );
}
