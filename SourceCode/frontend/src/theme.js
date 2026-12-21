import { createTheme } from '@mui/material/styles';

/*
 * MUI TEMASI: Figma tasarımındaki renkler, yazı tipi ve köşe yuvarlaklıkları TEK YERDE tanımlanır.
 * Bütün sayfalar bu temayı kullandığı için tasarım her yerde tutarlı olur (UI/UX ilkesi: tutarlılık).
 */
export const colors = {
  bg: '#1a1512',        // sayfa zemini (koyu kahve-siyah)
  card: '#231c18',      // kartların zemini
  cardBorder: '#3a2f29',// kart kenarlığı
  input: '#1c1613',     // form kutularının zemini
  peach: '#f4a77b',     // vurgu rengi (butonlar, yol bilgisi)
  peachDark: '#e8915f',
  text: '#f4ece1',      // ana yazı (krem)
  muted: '#b5a698',     // ikincil yazı
};

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: colors.peach, dark: colors.peachDark, contrastText: colors.bg },
    background: { default: colors.bg, paper: colors.card },
    text: { primary: colors.text, secondary: colors.muted },
    divider: colors.cardBorder,
    success: { main: '#8fd19e' },
    warning: { main: colors.peach },
    error: { main: '#f08a8a' },
  },
  typography: {
    fontFamily: '"Inter", system-ui, sans-serif',
    h1: { fontSize: '3.25rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.08 },
    h2: { fontSize: '1.75rem', fontWeight: 700 },
    h3: { fontSize: '1.25rem', fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 10, minHeight: 42, paddingInline: 18 } },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none', border: `1px solid ${colors.cardBorder}`, borderRadius: 16 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { backgroundColor: colors.input, borderRadius: 10 },
        notchedOutline: { borderColor: colors.cardBorder },
      },
    },
  },
});

// Telefon ekranlarında başlıkları küçült (mobil uyum)
theme.typography.h1 = {
  ...theme.typography.h1,
  [theme.breakpoints.down('sm')]: { fontSize: '2.25rem' },
};

export default theme;
