import { useState } from 'react';
import { Link as RouterLink, NavLink, useNavigate } from 'react-router-dom';
import {
  AppBar, Badge, Button, Container, Drawer, IconButton, List, ListItemButton, ListItemText,
  Toolbar, Typography, useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import { useCart } from '../cart/CartContext';
import { useAuth } from '../auth/AuthContext';
import { colors } from '../theme';

// Figma'daki üst menü bağlantıları
const links = [
  { to: '/fair', label: 'Fair Stands' },
  { to: '/furniture', label: 'Furniture' },
  { to: '/projects', label: 'Projects' },
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

// Sol üstteki MRC logosu (şeftali rozet + firma adı)
export function Logo() {
  return (
    <RouterLink to="/" className="logo">
      <span className="logo-badge">MRC</span>
      <Typography sx={{ fontWeight: 700, fontSize: 14, letterSpacing: '0.02em' }}>MRC FAIR &amp; FURNITURE</Typography>
    </RouterLink>
  );
}

export default function Header() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md')); // telefon/tablet: hamburger menü
  const [open, setOpen] = useState(false);
  const { me, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  // Sepet ikonu: içindeki ürün sayısını rozet olarak gösterir (şirket hesabında gösterilmez)
  const cartButton = me?.role === 'COMPANY' ? null : (
    <IconButton component={RouterLink} to="/cart" aria-label={`Cart, ${count} items`} sx={{ color: 'text.primary' }}>
      <Badge badgeContent={count} color="primary">
        <ShoppingBagOutlinedIcon />
      </Badge>
    </IconButton>
  );

  // Sağ üst: giriş durumuna göre değişen butonlar
  const accountButtons = me ? (
    <div className="header-actions">
      {cartButton}
      <Button
        variant="outlined"
        color="inherit"
        component={RouterLink}
        to={me.role === 'COMPANY' ? '/company' : '/account'}
        sx={{ borderColor: colors.cardBorder, bgcolor: colors.card }}
      >
        {me.role === 'COMPANY' ? 'Company Panel' : 'My Account'}
      </Button>
      <IconButton aria-label="Sign out" onClick={handleLogout} sx={{ color: 'text.secondary' }}>
        <LogoutIcon />
      </IconButton>
    </div>
  ) : (
    <div className="header-actions">
      {cartButton}
      <Button variant="outlined" color="inherit" component={RouterLink} to="/login" sx={{ borderColor: colors.cardBorder, bgcolor: colors.card }}>
        Sign In
      </Button>
    </div>
  );

  return (
    <AppBar position="static" elevation={0} sx={{ bgcolor: 'background.default', backgroundImage: 'none' }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: 76, gap: 2, borderBottom: `1px solid ${colors.cardBorder}` }}>
          <Logo />
          <div className="spacer" />
          {isMobile ? (
            <IconButton aria-label="Open menu" onClick={() => setOpen(true)} sx={{ color: 'text.primary' }}>
              <MenuIcon />
            </IconButton>
          ) : (
            <>
              {/* NavLink bulunduğun sayfanın linkine otomatik "active" sınıfı ekler, CSS'te vurgulanır */}
              <nav className="main-nav">
                {links.map((l) => (
                  <NavLink key={l.to} to={l.to} className="nav-link">{l.label}</NavLink>
                ))}
              </nav>
              <div className="spacer" />
              {accountButtons}
            </>
          )}
        </Toolbar>
      </Container>

      {/* Mobil menü: soldan açılan çekmece */}
      <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
        <div className="mobile-menu">
          <List>
            {links.map((l) => (
              <ListItemButton key={l.to} component={RouterLink} to={l.to} onClick={() => setOpen(false)}>
                <ListItemText primary={l.label} />
              </ListItemButton>
            ))}
          </List>
          <div className="mobile-menu-actions" onClick={() => setOpen(false)}>{accountButtons}</div>
        </div>
      </Drawer>
    </AppBar>
  );
}
