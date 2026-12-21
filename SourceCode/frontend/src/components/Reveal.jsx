import { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';

/*
 * SAYFA KAYDIRILDIKÇA BELİREN KUTU
 * İçindeki kart ekrana girince aşağıdan yukarı yumuşakça belirir (opacity 0 -> 1, 24px yukarı kayma).
 * IntersectionObserver: tarayıcının "bu eleman ekranda görünüyor mu?" bilgisini veren özelliği.
 * delay: kartlar sırayla gelsin diye milisaniye cinsinden gecikme.
 * Kullanıcı bilgisayarında "hareketi azalt" ayarı açıksa animasyon yapılmaz (erişilebilirlik).
 */
export default function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!el || reduceMotion || !('IntersectionObserver' in window)) {
      setShown(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShown(true);
        observer.disconnect(); // bir kez göründükten sonra izlemeyi bırak
      }
    }, { threshold: 0.12 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Box
      ref={ref}
      sx={{
        height: '100%',
        opacity: shown ? 1 : 0,
        transform: shown ? 'none' : 'translateY(24px)',
        transition: `opacity .6s ease ${delay}ms, transform .6s ease ${delay}ms`,
        '& > *': { height: '100%' },
      }}
    >
      {children}
    </Box>
  );
}
