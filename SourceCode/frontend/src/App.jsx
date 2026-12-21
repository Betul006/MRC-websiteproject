import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import RequireRole from './auth/RequireRole';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import AccountPage from './pages/AccountPage';
import CompanyPage from './pages/CompanyPage';
import FairPage from './pages/FairPage';
import FurniturePage from './pages/FurniturePage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AppointmentPage from './pages/AppointmentPage';
import OfferPage from './pages/OfferPage';
import AssistantPage from './pages/AssistantPage';

/*
 * SAYFA YÖNLENDİRMELERİ (React Router): hangi adreste hangi sayfanın açılacağı.
 */
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Herkese açık sayfalar */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/fair" element={<FairPage />} />
        <Route path="/furniture" element={<FurniturePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectDetailPage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Giriş yapmış müşteri */}
        <Route path="/account" element={<RequireRole><AccountPage /></RequireRole>} />
        <Route path="/order-complete" element={<RequireRole><OrderSuccessPage /></RequireRole>} />
        <Route path="/appointment" element={<RequireRole><AppointmentPage /></RequireRole>} />
        <Route path="/offer" element={<RequireRole><OfferPage /></RequireRole>} />
        {/* AI Asistan da giriş ister: Groq kotası sadece üyeler tarafından kullanılsın */}
        <Route path="/assistant" element={<RequireRole><AssistantPage /></RequireRole>} />

        {/* Sadece şirket hesabı */}
        <Route path="/company" element={<RequireRole role="COMPANY"><CompanyPage /></RequireRole>} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
