import { Link as RouterLink } from 'react-router-dom';
import { Paper, Typography } from '@mui/material';
import PhotoBox, { hoverZoomSx } from './PhotoBox';
import { projectImage } from '../utils/format';

/*
 * PROJE KARTI (Figma: "Öne çıkan projeler" ve Projeler sayfası)
 * Fotoğraf + "FOOD / 2025" + proje adı + "Istanbul · Fair stand". Tıklanınca proje detayı açılır.
 * Üstüne gelince kart hafifçe yukarı kalkar ve fotoğraf büyür (hoverZoomSx).
 */
export default function ProjectCard({ project }) {
  const p = project;
  const kind = p.section === 'FUAR' ? 'Fair stand' : 'Furniture';
  return (
    <Paper
      component={RouterLink}
      to={`/projects/${p.id}`}
      sx={{ overflow: 'hidden', textDecoration: 'none', color: 'text.primary', display: 'block', ...hoverZoomSx }}
    >
      <PhotoBox src={projectImage(p)} alt={p.title} sx={{ aspectRatio: '16 / 9', borderRadius: 0 }} />
      <div className="card-body">
        <Typography sx={{ color: 'primary.main', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          {[p.sector, p.year].filter(Boolean).join(' / ')}
        </Typography>
        <Typography sx={{ fontWeight: 700, fontSize: 17, mt: 0.5 }}>{p.title}</Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: 13 }}>{[p.city, kind].filter(Boolean).join(' · ')}</Typography>
      </div>
    </Paper>
  );
}
