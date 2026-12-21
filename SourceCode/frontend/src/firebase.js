import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

/*
 * Firebase bağlantısı (sadece GİRİŞ / KAYIT için kullanılıyor).
 * Bu bilgiler gizli değildir: her web sitesinin tarayıcıya giden kodunda bulunur.
 * Asıl gizli olan servis hesabı anahtarı backend'de ve proje klasörünün dışında duruyor.
 */
const firebaseConfig = {
  apiKey: 'AIzaSyAF9AVyFHQPtUQbODo3LLhDwFnjYpAzvz8',
  authDomain: 'mrc-web-5673b.firebaseapp.com',
  projectId: 'mrc-web-5673b',
  storageBucket: 'mrc-web-5673b.firebasestorage.app',
  messagingSenderId: '540870346519',
  appId: '1:540870346519:web:24e64ac22be23c366b9952',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
