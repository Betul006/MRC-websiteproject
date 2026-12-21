import { useState } from 'react';
import { Alert, Box, Button, CircularProgress, IconButton, Typography } from '@mui/material';
import AddPhotoAlternateOutlinedIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import CloseIcon from '@mui/icons-material/Close';
import api, { errorMessage } from '../api';
import { uploadUrl } from '../utils/format';
import { colors } from '../theme';

/*
 * FOTOĞRAF YÜKLEME KUTUSU (Ürün Ekle ve Projeler formlarında kullanılır)
 *
 * Nasıl çalışır?
 * 1) Kullanıcı bilgisayarından fotoğraf seçer.
 * 2) Her fotoğraf hemen backend'e gönderilir: POST /api/company/uploads (folder = products / projects)
 * 3) Backend dosyayı kontrol edip "uploads" klasörüne kaydeder ve yolunu döndürür (örn. /uploads/products/ab12.jpg)
 * 4) Bu yollar "value" listesinde tutulur; form kaydedilirken ürün/proje bilgisiyle birlikte gönderilir.
 *
 * value: fotoğraf yollarının listesi, onChange: liste değişince çağrılır
 * İlk fotoğraf KAPAK fotoğrafıdır (mağaza kartında / proje listesinde görünen).
 */
const MAX_MB = 5;

export default function ImageUploader({ folder, value, onChange, max = 10 }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleFiles(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = ''; // aynı dosya tekrar seçilebilsin diye kutuyu sıfırla
    if (files.length === 0) return;
    setError('');

    if (value.length + files.length > max) {
      setError(`You can add at most ${max} photos`);
      return;
    }
    // Tarayıcıda ilk kontrol (asıl kontrol backend'de yapılıyor)
    const tooBig = files.find((f) => f.size > MAX_MB * 1024 * 1024);
    if (tooBig) {
      setError(`${tooBig.name} is larger than ${MAX_MB} MB`);
      return;
    }

    setUploading(true);
    const urls = [];
    try {
      // Fotoğrafları sırayla gönder
      for (const file of files) {
        const form = new FormData();
        form.append('file', file);
        const res = await api.post('/company/uploads', form, { params: { folder } });
        urls.push(res.data.url);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      // Hata olsa bile o ana kadar yüklenenleri listeye ekle
      if (urls.length) onChange([...value, ...urls]);
      setUploading(false);
    }
  }

  function remove(url) {
    onChange(value.filter((u) => u !== url));
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
        {value.map((url, i) => (
          <Box key={url} sx={{ position: 'relative', width: 110, height: 84, borderRadius: 2, overflow: 'hidden', border: `1px solid ${colors.cardBorder}`, backgroundImage: `url("${uploadUrl(url)}")`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
            {i === 0 && (
              <Box sx={{ position: 'absolute', left: 6, bottom: 6, bgcolor: 'primary.main', color: colors.bg, fontSize: 10, fontWeight: 800, px: 0.75, borderRadius: 1 }}>
                COVER
              </Box>
            )}
            <IconButton aria-label="Remove photo" size="small" onClick={() => remove(url)} sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'rgba(26,21,18,0.8)', '&:hover': { bgcolor: colors.bg } }}>
              <CloseIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>
        ))}

        {/* Fotoğraf seçme butonu: içinde gizli <input type="file"> var */}
        <Button
          component="label"
          disabled={uploading || value.length >= max}
          sx={{ width: 110, height: 84, border: `1px dashed ${colors.cardBorder}`, borderRadius: 2, flexDirection: 'column', color: 'text.secondary', fontSize: 12, fontWeight: 600 }}
        >
          {uploading ? <CircularProgress size={22} /> : <><AddPhotoAlternateOutlinedIcon />Add photo</>}
          <input hidden type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleFiles} />
        </Button>
      </Box>
      <Typography sx={{ color: 'text.secondary', fontSize: 12, mt: 1 }}>
        JPG, PNG or WEBP · max {MAX_MB} MB each · the first photo is the cover
      </Typography>
      {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
    </Box>
  );
}
