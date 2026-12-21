package com.mrc.backend.entity.enums;

// Sipariş durumları (Hesabım > Siparişlerim tablosundaki "Durum" sütunu)
public enum OrderStatus {
    PREPARING,  // Hazırlanıyor (demo ödeme tamamlanınca)
    SHIPPED,    // Kargoda
    DELIVERED,  // Teslim edildi
    CANCELLED   // İptal
}
