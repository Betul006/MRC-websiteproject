package com.mrc.backend.entity.enums;

// Randevu durumları: müşteri talep oluşturur, şirket onaylar ya da reddeder.
public enum AppointmentStatus {
    PENDING,  // Onay bekliyor
    APPROVED, // Onaylandı
    REJECTED  // Reddedildi
}
