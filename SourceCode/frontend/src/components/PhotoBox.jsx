import { Box } from '@mui/material';

/*
 * Fotoğraf alanı. Fotoğraf "public/images" klasöründen gelir (örn. src="/images/fuar.jpg").
 * Dosya henüz eklenmediyse arkada koyu bir zemin görünür, sayfa bozulmaz.
 *
 * Fotoğraf ayrı bir iç katmanda ("photo-layer") duruyor. Böylece kartın üstüne gelince
 * sadece fotoğraf büyüyor, kutunun kendisi aynı boyutta kalıyor (overflow: hidden taşanı gizler).
 * Kartlarda: '&:hover .photo-layer': { transform: 'scale(1.06)' } şeklinde kullanılıyor (hoverZoomSx).
 */
export const hoverZoomSx = {
  transition: 'transform .3s ease, border-color .3s ease',
  '&:hover': { transform: 'translateY(-4px)', borderColor: 'primary.main' },
  '&:hover .photo-layer': { transform: 'scale(1.06)' },
};

export default function PhotoBox({ src, alt, sx, children }) {
  return (
    <Box
      role="img"
      aria-label={alt}
      sx={{
        position: 'relative', overflow: 'hidden', borderRadius: 3,
        backgroundColor: '#2e2520',
        ...sx,
      }}
    >
      <Box
        className="photo-layer"
        sx={{
          position: 'absolute', inset: 0,
          backgroundImage: src ? `url("${src}")` : 'none',
          backgroundSize: 'cover', backgroundPosition: 'center',
          transition: 'transform .6s ease',
        }}
      />
      {children}
    </Box>
  );
}
