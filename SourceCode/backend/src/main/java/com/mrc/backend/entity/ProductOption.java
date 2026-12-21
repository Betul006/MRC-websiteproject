package com.mrc.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

/*
 * Ürün seçeneği: Ürün detay sayfasındaki Renk / Malzeme / Ölçü düğmeleri.
 * Örnek: groupName="Malzeme", value="Masif", extraPrice=2400
 * NOT: Müşteri sadece seçeneğin ID'sini gönderir; ek fiyatı sunucu bu tablodan okur.
 * Böylece kimse tarayıcıda fiyatı değiştirip ucuza ürün alamaz.
 */
@Entity
@Table(name = "product_options")
public class ProductOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(nullable = false)
    private String groupName; // "Renk", "Malzeme", "Ölçü"

    @Column(nullable = false)
    private String value; // "Ceviz", "Masif", "180 × 90 cm"

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal extraPrice = BigDecimal.ZERO; // taban fiyata eklenecek tutar

    public Long getId() { return id; }
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
    public String getGroupName() { return groupName; }
    public void setGroupName(String groupName) { this.groupName = groupName; }
    public String getValue() { return value; }
    public void setValue(String value) { this.value = value; }
    public BigDecimal getExtraPrice() { return extraPrice; }
    public void setExtraPrice(BigDecimal extraPrice) { this.extraPrice = extraPrice; }
}
