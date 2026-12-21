package com.mrc.backend.entity.enums;

// Teklif durumları (Teklif Ver / Şirket > Teklifler)
public enum OfferStatus {
    PENDING,   // Yanıt bekliyor
    COUNTERED, // Şirket karşı teklif verdi
    ACCEPTED,  // Anlaşıldı -> müşteri ödeme yapabilir
    REJECTED,  // Reddedildi
    PAID       // Ödendi -> siparişe dönüştü
}
