package com.mrc.backend.entity;

import com.mrc.backend.entity.enums.OrderStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/*
 * Sipariş. Hocanın 3. maddesi (işlem geçmişi) bu tablodan gelir:
 * "Hesabım > Siparişlerim" sayfası kullanıcının siparişlerini TARİHİYLE listeler.
 */
@Entity
@Table(name = "orders") // "order" SQL'de ayrılmış kelime (ORDER BY), bu yüzden "orders"
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user; // siparişi veren müşteri

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt; // sipariş tarihi (işlem geçmişinde gösterilir)

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus status;

    // NOT: Toplam tutarı sunucu hesaplar ve buraya yazar; istemciden gelen tutar kullanılmaz.
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal totalAmount;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public OrderStatus getStatus() { return status; }
    public void setStatus(OrderStatus status) { this.status = status; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
    public List<OrderItem> getItems() { return items; }
}
