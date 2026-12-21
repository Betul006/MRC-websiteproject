package com.mrc.backend.entity;

import com.mrc.backend.entity.enums.SenderType;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/*
 * Teklif görüşmesindeki tek bir mesaj.
 * price doluysa bu mesaj bir karşı tekliftir (örn. "Karşı teklif: 108.000 TL").
 */
@Entity
@Table(name = "offer_messages")
public class OfferMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "offer_id")
    private Offer offer;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SenderType sender; // CUSTOMER ya da COMPANY

    @Column(nullable = false, length = 2000)
    private String message;

    @Column(precision = 12, scale = 2)
    private BigDecimal price; // karşı teklif tutarı (yoksa null)

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public Offer getOffer() { return offer; }
    public void setOffer(Offer offer) { this.offer = offer; }
    public SenderType getSender() { return sender; }
    public void setSender(SenderType sender) { this.sender = sender; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
