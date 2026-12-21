import { useCallback, useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import api, { errorMessage } from '../../api';
import { colors } from '../../theme';

/*
 * ŞİRKET PANELİ SEKMELERİNİN ORTAK PARÇALARI
 * Her sekmede tekrar tekrar yazmamak için burada toplandı.
 */

/*
 * useApiList: verilen adresten listeyi çeker.
 * data: gelen liste (yüklenirken null), error: hata metni, reload: listeyi tekrar çeker
 * (örn. bir kayıt güncellendikten sonra ekrandaki listeyi tazelemek için).
 */
export function useApiList(url) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const reload = useCallback(() => {
    setError('');
    return api.get(url)
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, [url]);

  useEffect(() => { reload(); }, [reload]);

  return { data, error, reload };
}

// Form hatası metni (api.js'teki ortak fonksiyon; backend'in fieldErrors alanını okur)
export { formError } from '../../api';

// Sekmenin başlığı ve kısa açıklaması
export function TabTitle({ title, subtitle, children }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap', mb: 2.5 }}>
      <Box>
        <Typography variant="h3" component="h2">{title}</Typography>
        {subtitle && <Typography sx={{ color: 'text.secondary', fontSize: 14, mt: 0.5 }}>{subtitle}</Typography>}
      </Box>
      {children}
    </Box>
  );
}

// Liste boşsa gösterilen yazı
export function Empty({ text }) {
  return <Typography color="text.secondary" sx={{ py: 2 }}>{text}</Typography>;
}

// Koyu kart içinde ikinci seviye kutu (soru, randevu, teklif kartları)
export const itemSx = {
  border: `1px solid ${colors.cardBorder}`, borderRadius: 3, p: 2, bgcolor: colors.input,
};

// Figma'daki ikincil (çerçeveli) buton görünümü
export const outlinedSx = { borderColor: colors.cardBorder, color: 'text.primary', bgcolor: colors.card };
