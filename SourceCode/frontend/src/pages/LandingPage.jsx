import { Link as RouterLink } from 'react-router-dom';
import { Button, Typography } from '@mui/material';
import NorthEastIcon from '@mui/icons-material/NorthEast';
import PhotoBox from '../components/PhotoBox';
import { colors } from '../theme';

/*
 * GİRİŞ EKRANI ("Fikirden mekâna.")
 * Ziyaretçi ilk olarak Fuar Stantları ya da Mobilya bölümünü seçer.
 */
function ChoiceCard({ to, number, label, title, text, image, light }) {
  return (
    <PhotoBox src={image} alt={title} sx={{ minHeight: { xs: 300, md: 460 }, display: 'flex', alignItems: 'flex-end', '&:hover .photo-layer': { transform: 'scale(1.05)' } }}>
      {/* Yazıların fotoğraf üzerinde okunabilmesi için alt kısımda koyu bir katman */}
      <div className="photo-shade" />
      <div className="choice-content">
        <Typography sx={{ color: 'primary.main', fontSize: 12, fontWeight: 700, letterSpacing: '0.06em' }}>
          {number} / {label}
        </Typography>
        <Typography sx={{ fontSize: { xs: 32, md: 44 }, fontWeight: 800, lineHeight: 1.1, mt: 1 }}>{title}</Typography>
        <Typography sx={{ mt: 1, mb: 2.5 }}>{text}</Typography>
        <Button
          component={RouterLink}
          to={to}
          variant="contained"
          endIcon={<NorthEastIcon />}
          sx={light ? { bgcolor: colors.text, color: colors.bg, '&:hover': { bgcolor: '#fff' } } : undefined}
        >
          Explore
        </Button>
      </div>
    </PhotoBox>
  );
}

export default function LandingPage() {
  return (
    <div>
      <Typography variant="h1" component="h1" sx={{ maxWidth: 560 }}>From idea to space.</Typography>
      <Typography sx={{ color: 'text.secondary', mt: 1.5, mb: 4, maxWidth: 520 }}>
        Design, production and installation for fair stands and living spaces.
      </Typography>

      {/* Masaüstünde yan yana, telefonda alt alta iki büyük kart */}
      <div className="choice-grid">
        <ChoiceCard to="/fair" number="01" label="FAIR" title="Fair Stands" text="Make room for your brand." image="/images/fuar.jpg" />
        <ChoiceCard to="/furniture" number="02" label="FURNITURE" title="Furniture" text="Made for your space." image="/images/mobilya.jpg" light />
      </div>

      <Typography sx={{ mt: 4, fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', color: 'text.secondary' }}>
        DESIGN / PRODUCTION / INSTALLATION
      </Typography>
    </div>
  );
}
