import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button, Typography } from '@mui/material';
import NorthEastIcon from '@mui/icons-material/NorthEast';
import HeroBanner from '../components/HeroBanner';
import ProjectCard from '../components/ProjectCard';
import Reveal from '../components/Reveal';
import { Loading, LoadError } from '../components/Loading';
import api, { errorMessage } from '../api';
import { colors } from '../theme';

/*
 * FUAR STANTLARI SAYFASI (Figma: "Fuarda fark edilir olun.")
 * Üstte fotoğraflı başlık + Book Appointment / Make an Offer / AI Assistant butonları,
 * altta "Featured projects": GET /api/projects?section=FUAR ile gelen ilk 3 proje.
 */
export const darkBtnSx = { bgcolor: 'rgba(35,28,24,.9)', color: colors.text, border: `1px solid ${colors.cardBorder}`, '&:hover': { bgcolor: colors.card } };

export default function FairPage() {
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/projects', { params: { section: 'FUAR' } })
      .then((res) => setProjects(res.data.slice(0, 3)))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  return (
    <>
      <HeroBanner
        image="/images/fuar.jpg"
        video="/videos/fuar.mp4"
        alt="Fair stand"
        crumb="01 / FAIR STANDS"
        title="Stand out at the fair."
        text="Design, production and installation in one place."
        actions={(
          <>
            <Button variant="contained" component={RouterLink} to="/appointment">Book Appointment</Button>
            <Button component={RouterLink} to="/offer" sx={darkBtnSx}>Make an Offer</Button>
          </>
        )}
        corner={<Button variant="contained" component={RouterLink} to="/assistant">AI Assistant</Button>}
      />

      <div className="section-head">
        <Typography variant="h2" component="h2" sx={{ fontSize: 24 }}>Featured projects</Typography>
        <Button component={RouterLink} to="/projects" endIcon={<NorthEastIcon fontSize="small" />} sx={darkBtnSx}>All projects</Button>
      </div>

      {error && <LoadError message={error} />}
      {!projects && !error && <Loading />}
      {projects && projects.length === 0 && <Typography color="text.secondary">Projects will be added soon.</Typography>}
      <div className="card-grid">
        {projects?.map((p, i) => <Reveal key={p.id} delay={i * 90}><ProjectCard project={p} /></Reveal>)}
      </div>
    </>
  );
}
