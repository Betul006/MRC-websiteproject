import { Link as RouterLink } from 'react-router-dom';
import WorkOutlinedIcon from '@mui/icons-material/WorkOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import PageHeader from '../components/PageHeader';
import HeroBanner from '../components/HeroBanner';
import Reveal from '../components/Reveal';
import './AboutPage.css';

/*
 * HAKKIMIZDA (Figma: "Tasarım, üretim ve kurulum tek elden.")
 * Sabit içerikli sayfa: backend'e istek atmaz.
 * Bu sayfanın içeriği düz HTML etiketleriyle (section, div, h2, p, ul, li, img) yazıldı,
 * görünümü AboutPage.css dosyasında. Üstteki başlık ve videolu banner diğer sayfalarla ortak bileşenler.
 */
const steps = [
  { no: '01', title: 'Design', text: 'We plan the stand around your brand identity, your visitors and the theme of the fair.' },
  { no: '02', title: 'Production', text: 'We build it in our own workshop with good materials and careful craftsmanship.' },
  { no: '03', title: 'Installation', text: 'We set it up on site on time, and take it down after the fair.' },
];

const services = [
  'Custom fair stands designed for your brand',
  'Modular and portable stand systems',
  'Installation support in Turkey and abroad',
  'Custom furniture for homes and offices',
];

const highlights = [
  { icon: <WorkOutlinedIcon />, title: 'Everything in one place', text: 'Design, production, transport and assembly are all done by our own team, which saves you time and money.' },
  { icon: <EventOutlinedIcon />, title: 'On-time delivery', text: 'Your stand is ready and complete on the date we agreed.' },
  { icon: <HandshakeOutlinedIcon />, title: 'Professional and personal', text: 'We work like a big company but give every client our full attention.' },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        crumb="WHO WE ARE"
        title="Design, production and installation in one place."
        subtitle="We are a design and build team producing fair stands and custom furniture."
      />

      <HeroBanner
        image="/images/hakkimizda.jpg"
        video="/videos/hakkimizda.mp4"
        alt="MRC workshop"
        crumb="MRC / ISTANBUL"
        title="From workshop to site."
        text="We produce solutions that fit your brand identity and your space."
        actions={<RouterLink to="/contact" className="about-btn">Get in touch</RouterLink>}
      />

      <div className="about">
        {/* 3 adım */}
        <section className="about-grid">
          {steps.map((s, i) => (
            <Reveal key={s.no} delay={i * 90}>
              <div className="about-card">
                <span className="about-label">{s.no}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </Reveal>
          ))}
        </section>

        {/* What we do: solda yazı ve hizmet listesi, sağda fotoğraf */}
        <Reveal>
          <section className="about-what">
            <div>
              <span className="about-label">WHAT WE DO</span>
              <h2>We help brands stand out at fairs.</h2>
              <p className="about-muted">
                We handle every step ourselves, from the first sketch to the last screw. Each project is planned for the brand it belongs to.
              </p>
              <ul className="about-list">
                {services.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
            <img src="/images/esda-store-1.jpg" alt="MRC fair stand" className="about-photo" />
          </section>
        </Reveal>

        {/* 3 öne çıkan özellik */}
        <section className="about-grid">
          {highlights.map((h, i) => (
            <Reveal key={h.title} delay={i * 90}>
              <div className="about-card">
                <div className="about-icon">{h.icon}</div>
                <h3>{h.title}</h3>
                <p>{h.text}</p>
              </div>
            </Reveal>
          ))}
        </section>

        {/* İletişim şeridi */}
        <Reveal>
          <section className="about-contact">
            <div>
              <h2>Visit our showroom</h2>
              <p className="about-muted">See our workshop and talk about your project over a coffee.</p>
            </div>
            <RouterLink to="/contact" className="about-btn">Get in touch</RouterLink>
          </section>
        </Reveal>
      </div>
    </>
  );
}
