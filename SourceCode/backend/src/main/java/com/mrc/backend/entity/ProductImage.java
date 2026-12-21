package com.mrc.backend.entity;

import jakarta.persistence.*;

/*
 * Ürün fotoğrafı.
 * NOT: Fotoğrafın kendisi veritabanında DEĞİL, sunucudaki "uploads" klasöründe durur.
 * Veritabanında sadece dosyanın yolu (url) tutulur. Böylece veritabanı şişmez.
 */
@Entity
@Table(name = "product_images")
public class ProductImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Çoka-bir ilişki: birçok fotoğraf tek bir ürüne aittir.
    // LAZY: ürün bilgisi sadece gerçekten istendiğinde veritabanından çekilir (performans).
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(nullable = false)
    private String url; // örn. /uploads/products/3f2a....jpg

    private int sortOrder; // galerideki sırası (0 = kapak fotoğrafı)

    public Long getId() { return id; }
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
}
