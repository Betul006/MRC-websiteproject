import { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';
import PageHeader from '../components/PageHeader';
import Gallery from '../components/Gallery';
import { Loading, LoadError } from '../components/Loading';
import api, { errorMessage } from '../api';
import { uploadUrl } from '../utils/format';
import { colors } from '../theme';

/*
 * PROJE DETAYI (Figma: "WorldFood Istanbul 2025")
 * Adresteki id ile (örn. /projects/3) GET /api/projects/3 çağrılır.
 * Fotoğraflar kaydırmalı galeride gösterilir; büyütme sadece ikonlarla (büyüteç ve dürbün).
 */
export default function ProjectDetailPage() {
  const { id } = useParams(); // adresteki :id kısmı
  const [project, setProject] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setProject(null);
    setError('');
    api.get(`/projects/${id}`).then((res) => setProject(res.data)).catch((err) => setError(errorMessage(err)));
  }, [id]);

  if (error) return <LoadError message={error} />;
  if (!project) return <Loading />;

  const p = project;
  // Yüklenmiş fotoğraf yoksa public/images/proje-<id>.jpg kullanılır
  const images = p.images.length ? p.images.map(uploadUrl) : [`/images/proje-${p.id}.jpg`];
  const kind = p.section === 'FUAR' ? 'FAIR STAND' : 'FURNITURE';

  return (
    <>
      <PageHeader
        crumb={`PROJECTS / ${kind}`}
        title={p.title}
        subtitle={[p.city, p.year, p.sector && `${p.sector} sector`].filter(Boolean).join(' · ')}
      />

      <Gallery
        images={images}
        title={p.title}
        overlay={(
          <>
            <Typography sx={{ fontSize: { xs: 26, md: 38 }, fontWeight: 800, lineHeight: 1.1 }}>See the stand up close.</Typography>
            <Typography sx={{ mt: 0.75 }}>View the photos full size.</Typography>
          </>
        )}
      />

      <Typography variant="h3" component="h2" sx={{ mb: 1 }}>About the project</Typography>
      <Typography sx={{ color: 'text.secondary', mb: 1 }}>
        {p.description || 'The whole process, from design to production and installation, was carried out by the MRC team.'}
      </Typography>
      {p.fairName && <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>Fair: {p.fairName}</Typography>}

      <Box sx={{ mt: 3, mb: 6 }}>
        <Button component={RouterLink} to="/projects" color="inherit" sx={{ bgcolor: colors.card }}>← All projects</Button>
      </Box>
    </>
  );
}
