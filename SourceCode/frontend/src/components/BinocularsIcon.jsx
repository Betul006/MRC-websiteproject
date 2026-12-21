import { SvgIcon } from '@mui/material';

/*
 * DÜRBÜN İKONU: MUI'nin hazır ikonlarında dürbün olmadığı için basit bir SVG çizdik.
 * Galeride "yakından bak" (yakınlaştırılmış tam ekran) butonunda kullanılıyor.
 */
export default function BinocularsIcon(props) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="6" cy="16" r="3.5" />
        <circle cx="18" cy="16" r="3.5" />
        <path d="M9.5 16h5" />
        <path d="M3 14.5 6 6h3.5v7" />
        <path d="M21 14.5 18 6h-3.5v7" />
      </g>
    </SvgIcon>
  );
}
