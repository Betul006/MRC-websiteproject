package com.mrc.backend.security;

import com.mrc.backend.entity.enums.Role;

/*
 * Token doğrulandıktan sonra "isteği yapan kişi" bilgisi olarak saklanan küçük nesne.
 * Rol veritabanından gelir; tarayıcıdan gelen hiçbir bilgiyle değiştirilemez.
 */
public record AuthUser(Long userId, String email, Role role) {}
