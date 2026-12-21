package com.mrc.backend.entity.enums;

// Kullanıcı rolleri. Rolü HER ZAMAN sunucu atar, istekten gelen rol kabul edilmez.
// NOT: Tek şirket var; COMPANY hesabı elle oluşturulur, siteden şirket kaydı yapılamaz.
public enum Role {
    CUSTOMER, // müşteri
    COMPANY   // şirket (admin)
}
