import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import PhotoBox from './PhotoBox';

/*
 * FOTOĞRAFLI BÜYÜK BAŞLIK ALANI (Figma: Fuar Stantları, Mobilya, Hakkımızda, Proje detayı)
 * Fotoğrafın üzerinde: küçük şeftali yol bilgisi, büyük başlık, kısa açıklama ve butonlar.
 * corner: sağ alt köşeye konan ek buton (örn. "AI Assistant")
 * video: verilirse fotoğrafın yerine arkada sessiz, döngüde oynayan video gösterilir (örn. "/videos/fuar.mp4").
 *        Video bulunamazsa ya da kullanıcı "animasyonları azalt" ayarını açtıysa fotoğraf görünür.
 */
const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function HeroBanner({ image, video, alt, crumb, title, text, actions, corner, height = { xs: 340, md: 380 }, children }) {
  const [videoFailed, setVideoFailed] = useState(false);
  const showVideo = video && !videoFailed && !reduceMotion;

  return (
    <PhotoBox src={image} alt={alt} sx={{ minHeight: height, display: 'flex', alignItems: 'flex-end', mb: 4 }}>
      {showVideo && (
        <Box
          component="video"
          src={video}
          poster={image}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          onError={() => setVideoFailed(true)}
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
      )}
      {/* Yazılar okunsun diye fotoğrafın alt kısmını koyulaştıran katman */}
      <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(20,15,12,.9), rgba(20,15,12,.15) 65%)' }} />
      <Box sx={{ position: 'relative', p: { xs: 3, md: 4 }, width: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
        <Box sx={{ maxWidth: 680 }}>
          {crumb && (
            <Typography sx={{ color: 'primary.main', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em' }}>{crumb}</Typography>
          )}
          <Typography component="h1" sx={{ fontSize: { xs: 32, md: 46 }, fontWeight: 800, lineHeight: 1.1, mt: 1 }}>{title}</Typography>
          {text && <Typography sx={{ mt: 1 }}>{text}</Typography>}
          {actions && <Box sx={{ display: 'flex', gap: 1, mt: 2.5, flexWrap: 'wrap' }}>{actions}</Box>}
          {children}
        </Box>
        {corner}
      </Box>
    </PhotoBox>
  );
}
