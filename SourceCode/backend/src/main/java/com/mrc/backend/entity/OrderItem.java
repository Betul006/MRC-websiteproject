package com.mrc.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

/*
 * Siparişteki bir satır (örn. "Linea masa · Ceviz · Masif · 2 adet").
 * NOT: Ürün adı ve birim fiyat sipariş anında BURAYA KOPYALANIR.
 * Şirket ürünün fiyatını sonradan değiştirse bile eski siparişlerin tutarı doğru kalır.
 */
@Entity
@Table(name = "order_items")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id")
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    private Product product; // ürün sonradan silinse bile sipariş satırı kalır

    @Column(nullable = false)
    private String productName; // sipariş anındaki ürün adı

    @Column(length = 500)
    private String selectedOptions; // örn. "Ceviz · Masif · 180 × 90 cm"

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal unitPrice; // seçenekler dahil 1 adedin fiyatı

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal lineTotal; // unitPrice × quantity

    public Long getId() { return id; }
    public Order getOrder() { return order; }
    public void setOrder(Order order) { this.order = order; }
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }
    public String getSelectedOptions() { return selectedOptions; }
    public void setSelectedOptions(String selectedOptions) { this.selectedOptions = selectedOptions; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
    public BigDecimal getLineTotal() { return lineTotal; }
    public void setLineTotal(BigDecimal lineTotal) { this.lineTotal = lineTotal; }
}
