import { useEffect, useRef, useState } from 'react';
import { Box, Dialog, IconButton, Tooltip, Typography, Zoom } from '@mui/material';
import { keyframes } from '@emotion/react';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import CloseIcon from '@mui/icons-material/Close';
import BinocularsIcon from './BinocularsIcon';
import PhotoBox from './PhotoBox';

/*
 * KAYDIRMALI PROJE GALERİSİ (Figma: Proje detayı)
 * - Büyük fotoğraf: parmakla/fareyle sağa-sola kaydırılır ya da oklarla değiştirilir.
 *   Fotoğraflar yan yana dizili bir şeritte duruyor; şerit translateX ile kaydırılınca
 *   yeni fotoğraf yandan kayarak gelir (CSS transition).
 * - Tam ekran görüntüleyici büyüyerek açılır (MUI'nin Zoom geçişi), içindeki fotoğraflar yumuşakça belirir.
 * - Altında küçük resimler: tıklanınca o fotoğraf açılır.
 * - Sadece İKON ile büyütme (yazı yok):
 *     🔍 büyüteç  -> fotoğraf tam ekran açılır
 *     dürbün     -> fotoğraf tam ekran ve 2 kat yakınlaştırılmış açılır (fareyle gezilebilir)
 * images: tam fotoğraf adreslerinin listesi
 */

// Kaydırma hareketi: parmak/fare en az 50px kayarsa önceki/sonraki fotoğrafa geç
function useSwipe(onLeft, onRight) {
  const startX = useRef(null);
  return {
    onPointerDown: (e) => { startX.current = e.clientX; },
    onPointerUp: (e) => {
      if (startX.current === null) return;
      const diff = e.clientX - startX.current;
      startX.current = null;
      if (diff > 50) onRight();
      if (diff < -50) onLeft();
    },
  };
}

// Tam ekranda fotoğraf değişince yumuşakça belirme animasyonu
const fadeIn = keyframes`
  from { opacity: 0; transform: scale(0.98); }
  to { opacity: 1; transform: scale(1); }
`;

const iconBtnSx = { bgcolor: 'rgba(26,21,18,.75)', color: '#f4ece1', '&:hover': { bgcolor: 'rgba(26,21,18,.95)' } };

export default function Gallery({ images, title, overlay }) {
  const [index, setIndex] = useState(0);
  const [viewer, setViewer] = useState(null); // null = kapalı, { zoom: false | true }
  const count = images.length;

  const next = () => setIndex((i) => (i + 1) % count);
  const prev = () => setIndex((i) => (i - 1 + count) % count);
  const swipe = useSwipe(next, prev);

  if (count === 0) {
    return <PhotoBox alt={title} sx={{ height: { xs: 260, md: 420 }, mb: 2 }} />;
  }

  return (
    <Box sx={{ mb: 3 }}>
      {/* Büyük fotoğraf alanı: içinde bütün fotoğraflar yan yana bir şerit halinde */}
      <Box
        sx={{
          position: 'relative', overflow: 'hidden', borderRadius: 3, bgcolor: '#2e2520',
          height: { xs: 280, md: 440 }, touchAction: 'pan-y', userSelect: 'none', cursor: 'grab',
        }}
      >
        {/* Şerit: index kaç ise o kadar fotoğraf genişliği sola kayar (-100%, -200%...) */}
        <Box
          sx={{
            display: 'flex', height: '100%',
            transform: `translateX(-${index * 100}%)`,
            transition: 'transform .55s cubic-bezier(.22,.61,.36,1)',
          }}
        >
          {images.map((src, i) => (
            <Box
              key={src}
              role="img"
              aria-label={`${title} photo ${i + 1}`}
              aria-hidden={i !== index}
              sx={{ flex: '0 0 100%', height: '100%', backgroundImage: `url("${src}")`, backgroundSize: 'cover', backgroundPosition: 'center' }}
            />
          ))}
        </Box>
        <Box {...swipe} sx={{ position: 'absolute', inset: 0 }} />
        <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(to top, rgba(20,15,12,.85), transparent 55%)' }} />

        {/* Sol alttaki yazı (Figma: "Standı yakından görün") ve büyütme ikonları */}
        <Box sx={{ position: 'absolute', left: { xs: 20, md: 32 }, right: { xs: 20, md: 32 }, bottom: { xs: 20, md: 28 }, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, pointerEvents: 'none' }}>
          <Box>{overlay}</Box>
          <Box sx={{ display: 'flex', gap: 1, pointerEvents: 'auto' }}>
            <Tooltip title="Full screen">
              <IconButton aria-label="Open photo full screen" onClick={() => setViewer({ zoom: false })} sx={iconBtnSx}><ZoomInIcon /></IconButton>
            </Tooltip>
            <Tooltip title="Close-up">
              <IconButton aria-label="Open photo close-up" onClick={() => setViewer({ zoom: true })} sx={iconBtnSx}><BinocularsIcon /></IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Sağ/sol oklar ve fotoğraf sayacı */}
        {count > 1 && (
          <>
            <IconButton aria-label="Previous photo" onClick={prev} sx={{ ...iconBtnSx, position: 'absolute', left: 12, top: '45%' }}><ChevronLeftIcon /></IconButton>
            <IconButton aria-label="Next photo" onClick={next} sx={{ ...iconBtnSx, position: 'absolute', right: 12, top: '45%' }}><ChevronRightIcon /></IconButton>
            <Typography sx={{ position: 'absolute', top: 14, right: 16, fontSize: 12, fontWeight: 700, bgcolor: 'rgba(26,21,18,.75)', px: 1, py: 0.25, borderRadius: 1 }}>
              {index + 1} / {count}
            </Typography>
          </>
        )}
      </Box>

      {/* Küçük resimler */}
      {count > 1 && (
        <Box sx={{ display: 'flex', gap: 1.5, mt: 1.5, overflowX: 'auto', pb: 0.5 }}>
          {images.map((src, i) => (
            <Box
              key={src}
              component="button"
              aria-label={`Show photo ${i + 1}`}
              onClick={() => setIndex(i)}
              sx={{
                flex: '0 0 auto', width: { xs: 110, md: 'calc((100% - 24px) / 3)' }, maxWidth: 360, height: { xs: 70, md: 90 },
                borderRadius: 2, cursor: 'pointer', p: 0,
                border: i === index ? '2px solid' : '2px solid transparent', borderColor: i === index ? 'primary.main' : 'transparent',
                backgroundImage: `url("${src}")`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: '#2e2520',
                opacity: i === index ? 1 : 0.6,
                transition: 'opacity .3s ease, border-color .3s ease',
                '&:hover': { opacity: 1 },
              }}
            />
          ))}
        </Box>
      )}

      {viewer && (
        <Viewer images={images} title={title} start={index} zoomed={viewer.zoom} onClose={(i) => { setIndex(i); setViewer(null); }} />
      )}
    </Box>
  );
}

// TAM EKRAN GÖRÜNTÜLEYİCİ: oklar, kaydırma, klavye (← → Esc), tıklayınca yakınlaştırma
function Viewer({ images, title, start, zoomed, onClose }) {
  const [i, setI] = useState(start);
  const [zoom, setZoom] = useState(zoomed);
  const [origin, setOrigin] = useState('50% 50%'); // yakınlaştırmanın merkezi (fare nerede)
  const count = images.length;

  const next = () => { setI((v) => (v + 1) % count); setZoom(false); };
  const prev = () => { setI((v) => (v - 1 + count) % count); setZoom(false); };
  const swipe = useSwipe(next, prev);

  // Klavye ile gezinme
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Yakınlaştırılmışken fare hareket ettikçe fotoğrafın o kısmı görünsün
  function handleMove(e) {
    if (!zoom) return;
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  }

  return (
    <Dialog
      fullScreen
      open
      onClose={() => onClose(i)}
      slots={{ transition: Zoom }}
      slotProps={{
        transition: { timeout: 350 },
        paper: { sx: { bgcolor: 'rgba(10,8,7,.97)', border: 'none', borderRadius: 0 } },
      }}
    >
      <Box sx={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }} onMouseMove={handleMove} {...(zoom ? {} : swipe)}>
        <Box
          key={i}
          component="img"
          src={images[i]}
          alt={`${title} photo ${i + 1}`}
          onClick={() => setZoom(!zoom)}
          draggable={false}
          sx={{
            width: '100%', height: '100%', objectFit: 'contain', userSelect: 'none',
            cursor: zoom ? 'zoom-out' : 'zoom-in', transition: 'transform .25s',
            animation: `${fadeIn} .35s ease`,
            transform: zoom ? 'scale(2.2)' : 'none', transformOrigin: origin,
          }}
        />
        <Box sx={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: 1 }}>
          <Tooltip title={zoom ? 'Zoom out' : 'Close-up'}>
            <IconButton aria-label={zoom ? 'Zoom out' : 'Close-up'} onClick={() => setZoom(!zoom)} sx={iconBtnSx}>
              {zoom ? <ZoomOutIcon /> : <BinocularsIcon />}
            </IconButton>
          </Tooltip>
          <IconButton aria-label="Close" onClick={() => onClose(i)} sx={iconBtnSx}><CloseIcon /></IconButton>
        </Box>
        {count > 1 && (
          <>
            <IconButton aria-label="Previous photo" onClick={prev} sx={{ ...iconBtnSx, position: 'absolute', left: 16, top: '50%' }}><ChevronLeftIcon /></IconButton>
            <IconButton aria-label="Next photo" onClick={next} sx={{ ...iconBtnSx, position: 'absolute', right: 16, top: '50%' }}><ChevronRightIcon /></IconButton>
          </>
        )}
        <Typography sx={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', fontSize: 13, color: '#b5a698' }}>
          {i + 1} / {count}
        </Typography>
      </Box>
    </Dialog>
  );
}
