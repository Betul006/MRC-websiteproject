/*
 * Ortak biçimlendirme ve etiket fonksiyonları.
 * Backend durumları İngilizce kod olarak gönderir (örn. "PREPARING"); ekranda Türkçe karşılığını gösteriyoruz.
 */
import { API_ORIGIN } from '../api';

// 450 -> "$450", 1250.5 -> "$1,250.50"
export function formatPrice(value) {
  const n = Number(value || 0);
  return n.toLocaleString('en-US', {
    style: 'currency', currency: 'USD',
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2,
  });
}

// "2026-12-08T14:30:00" -> "December 8, 2026"
export function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
}

// "2026-12-16T14:30:00" -> "December 16 · 14:30"
export function formatDateTime(value) {
  if (!value) return '';
  const d = new Date(value);
  const day = d.toLocaleDateString('en-US', { day: 'numeric', month: 'long' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${day} · ${time}`;
}

/*
 * Ürün fotoğrafı: backend'de yüklenmiş fotoğraf varsa onu, yoksa public/images klasöründeki
 * "urun-<id>.jpg" dosyasını kullanır. O da yoksa PhotoBox koyu zemin gösterir.
 */
export function productImage(product) {
  if (product?.coverImage) return uploadUrl(product.coverImage);
  if (product?.images?.length) return uploadUrl(product.images[0]);
  return product?.id ? `/images/urun-${product.id}.jpg` : null;
}

export const sectionLabel = { FUAR: 'Fair products', MOBILYA: 'Furniture' };

// Durum -> { etiket, renk tonu }  (renk tonu StatusChip'te kullanılır)
export const orderStatus = {
  PREPARING: { label: 'Preparing', tone: 'warning' },
  SHIPPED: { label: 'Shipped', tone: 'warning' },
  DELIVERED: { label: 'Delivered', tone: 'success' },
  CANCELLED: { label: 'Cancelled', tone: 'error' },
};
export const appointmentStatus = {
  PENDING: { label: 'Awaiting approval', tone: 'warning' },
  APPROVED: { label: 'Approved', tone: 'success' },
  REJECTED: { label: 'Rejected', tone: 'error' },
};
export const offerStatus = {
  PENDING: { label: 'Awaiting reply', tone: 'warning' },
  COUNTERED: { label: 'Counter offer', tone: 'warning' },
  ACCEPTED: { label: 'Agreed', tone: 'success' },
  REJECTED: { label: 'Rejected', tone: 'error' },
  PAID: { label: 'Paid', tone: 'success' },
};
export const appointmentType = {
  HOME_MEASUREMENT: 'Home measurement',
  DESIGN_MEETING: 'Design meeting',
  FAIR_STAND_MEETING: 'Fair stand meeting',
};
export const meetingMode = { ONLINE: 'Online', IN_PERSON: 'In person' };
export const jobStatus = {
  PLANNED: { label: 'Planned', tone: 'info' },
  IN_PROGRESS: { label: 'In progress', tone: 'warning' },
  DONE: { label: 'Done', tone: 'success' },
};

// Proje kapak fotoğrafı: yüklenmiş fotoğraf yoksa public/images/proje-<id>.jpg
export function projectImage(project) {
  if (project?.coverImage) return uploadUrl(project.coverImage);
  if (project?.images?.length) return uploadUrl(project.images[0]);
  return project?.id ? `/images/proje-${project.id}.jpg` : null;
}

// Fotoğraf yolunu tam adrese çevirir:
//  "/uploads/projects/a.jpg" (panelden yüklenen, backend'de durur) -> "http://localhost:8080/uploads/projects/a.jpg"
//  "/images/a.jpg" (frontend/public/images klasöründe durur) -> olduğu gibi kalır
export function uploadUrl(path) {
  return path?.startsWith('/uploads/') ? API_ORIGIN + path : path;
}

// Tarih nesnesini backend'in beklediği biçime çevirir: 2026-12-16 (saat dilimi kaymasın diye elle)
export function toIsoDate(d) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
