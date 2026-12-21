package com.mrc.backend.entity;

import com.mrc.backend.entity.enums.OfferStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/*
 * Müşterinin özel iş için verdiği fiyat teklifi (Teklif Ver / Şirket > Teklifler).
 * Şirket onaylar, karşı teklif verir ya da mesajlaşmaya yönlendirir.
 * NOT: Ödenecek tutar (agreedPrice) SADECE şirket onayladığında dolar.
 * Müşterinin yazdığı tutar tek başına bir ödeme tutarı olamaz.
 */
@Entity
@Table(name = "offers")
public class Offer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "service_type_id")
    private ServiceType serviceType;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal customerPrice; // müşterinin teklif ettiği tutar

    @Column(precision = 12, scale = 2)
    private BigDecimal agreedPrice; // iki tarafın anlaştığı tutar (anlaşma yoksa null)

    @Column(length = 2000)
    private String note;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OfferStatus status;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // Teklif görüşmesindeki mesajlar (karşı teklifler dahil), eskiden yeniye sıralı
    @OneToMany(mappedBy = "offer", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("createdAt ASC")
    private List<OfferMessage> messages = new ArrayList<>();

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public ServiceType getServiceType() { return serviceType; }
    public void setServiceType(ServiceType serviceType) { this.serviceType = serviceType; }
    public BigDecimal getCustomerPrice() { return customerPrice; }
    public void setCustomerPrice(BigDecimal customerPrice) { this.customerPrice = customerPrice; }
    public BigDecimal getAgreedPrice() { return agreedPrice; }
    public void setAgreedPrice(BigDecimal agreedPrice) { this.agreedPrice = agreedPrice; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
    public OfferStatus getStatus() { return status; }
    public void setStatus(OfferStatus status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public List<OfferMessage> getMessages() { return messages; }
}
