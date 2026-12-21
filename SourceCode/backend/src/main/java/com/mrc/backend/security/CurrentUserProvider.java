package com.mrc.backend.security;

import com.mrc.backend.entity.User;

/*
 * "İsteği yapan kullanıcı kim?" sorusunun cevabını veren arayüz.
 * Service'ler kullanıcıyı HER ZAMAN buradan alır; istekte gönderilen bir "userId"ye asla güvenmez.
 * NOT: Bu sayede kimse URL'deki ya da istekteki ID'yi değiştirip başkasının verisini göremez.
 *
 * Paket 2'de geçici olarak DevCurrentUserProvider kullanılıyor (demo müşteri).
 * Paket 3'te Firebase token'ını doğrulayan gerçek sürümle değiştirilecek.
 */
public interface CurrentUserProvider {
    User getCurrentUser();
}
