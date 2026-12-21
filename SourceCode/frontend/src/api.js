import axios from 'axios';
import { auth } from './firebase';

/*
 * Backend'e (Spring Boot, port 8080) istek gönderen ortak axios nesnesi.
 * Her istekten önce giriş yapmış kullanıcının Firebase token'ı "Authorization" başlığına eklenir.
 * Backend bu token'ı doğrulayıp kullanıcının kim olduğunu ve rolünü anlar.
 */
// Backend'in adresi. Fotoğraf yolları (/uploads/...) da bu adrese eklenerek gösterilir.
export const API_ORIGIN = 'http://localhost:8080';

const api = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken(); // süresi dolmuşsa Firebase otomatik yeniler
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Backend'in hata mesajını kullanıcıya gösterilebilir bir metne çevirir
export function errorMessage(err) {
  if (err?.response?.data?.message) return err.response.data.message;
  // İstek gitti ama hiç cevap gelmedi: backend kapalı ya da ulaşılamıyor
  if (err?.request && !err?.response) return 'Cannot reach the server. Is the backend running?';
  return 'Something went wrong, please try again';
}

/*
 * Form hatası: backend alan alan hata gönderirse (fieldErrors, örn. { price: "Price must be at least $1" })
 * hepsini tek satırda gösterir. Yoksa genel hata mesajını gösterir.
 */
export function formError(err) {
  const fields = err?.response?.data?.fieldErrors;
  if (fields && Object.keys(fields).length) return Object.values(fields).join(' · ');
  return errorMessage(err);
}

export default api;
