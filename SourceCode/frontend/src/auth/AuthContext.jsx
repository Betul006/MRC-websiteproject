import { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '../firebase';
import api from '../api';

/*
 * GİRİŞ DURUMU (AuthContext)
 * Uygulamanın her yerinden "kim giriş yaptı, rolü ne?" bilgisine ulaşmamızı sağlar.
 * - user: Firebase kullanıcısı (giriş yapılmamışsa null)
 * - me:   backend'deki bilgisi { id, fullName, email, role: 'CUSTOMER' | 'COMPANY' }
 * NOT: Rol bilgisi tarayıcıda uydurulmaz, her zaman backend'den (/api/me) gelir.
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);

  // Firebase oturumu değişince (giriş, çıkış, sayfa yenileme) çalışır
  useEffect(() => {
    return onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        try {
          const res = await api.get('/me');
          setMe(res.data);
        } catch {
          setMe(null);
        }
      } else {
        setMe(null);
      }
      setLoading(false);
    });
  }, []);

  async function login(email, password) {
    await signInWithEmailAndPassword(auth, email, password);
    const res = await api.get('/me');
    setMe(res.data);
    return res.data;
  }

  // Siteden sadece MÜŞTERİ kaydı yapılır; şirket hesabı Firebase panelinden açıldı
  async function register(fullName, email, password) {
    await createUserWithEmailAndPassword(auth, email, password);
    const res = await api.put('/me', { fullName });
    setMe(res.data);
    return res.data;
  }

  async function logout() {
    await signOut(auth);
    setMe(null);
  }

  const value = { user, me, loading, login, register, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
