import { Container, Typography } from '@mui/material';

// Figma'daki alt bilgi: solda firma adı ve slogan, sağda şehir ve e-posta (stil: styles/site.css -> .site-footer)
export default function Footer() {
  return (
    <Container maxWidth="lg" component="footer">
      <div className="site-footer">
        <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.04em' }}>
          MRC FAIR &amp; FURNITURE &nbsp;/&nbsp; DESIGN · PRODUCTION · INSTALLATION
        </Typography>
        <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>
          Istanbul, Türkiye &nbsp;·&nbsp; info@mrcfuar.com
        </Typography>
      </div>
    </Container>
  );
}
