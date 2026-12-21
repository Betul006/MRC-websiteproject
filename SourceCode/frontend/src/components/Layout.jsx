import { Outlet } from 'react-router-dom';
import { Container } from '@mui/material';
import Header from './Header';
import Footer from './Footer';

// Bütün sayfaların ortak iskeleti: üstte menü, ortada sayfa içeriği (Outlet), altta alt bilgi
export default function Layout() {
  return (
    <div className="layout">
      <Header />
      <Container maxWidth="lg" component="main" sx={{ flex: 1, pt: 4 }}>
        <Outlet />
      </Container>
      <Footer />
    </div>
  );
}
