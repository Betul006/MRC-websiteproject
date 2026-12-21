package com.mrc.backend.entity;

import com.mrc.backend.entity.enums.Section;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/*
 * Mağazadaki ürün (örn. Linea masa, Modüler stand).
 * Ürünü şirket "Ürün Ekle" sekmesinden ekler, stoğunu "Stok Güncelle" sekmesinden değiştirir.
 */
@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(length = 2000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Section section; // FUAR ya da MOBILYA (Mağaza'daki "Fuar ürünleri / Mobilya" sekmeleri)

    private String subCategory; // örn. "Oturma alanı", "Yemek alanı"

    // NOT: Para için double değil BigDecimal kullanıyoruz; double kuruşlarda yuvarlama hatası yapar.
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal basePrice; // seçenekler eklenmeden önceki taban fiyat

    @Column(nullable = false)
    private Integer stock;

    @Column(nullable = false)
    private boolean active = true; // false ise ürün mağazada gösterilmez (silmek yerine gizleriz)

    // true ise ürün şirket panelinden SİLİNMİŞTİR (sipariş/soru geçmişi olduğu için kaydı tutuluyor).
    // columnDefinition: tabloya sütun eklenirken eski satırlar otomatik "false" olsun diye.
    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean deleted = false;

    // NOT: @Version iyimser kilitleme (optimistic locking) sağlar.
    // İki müşteri aynı anda son ürünü almaya çalışırsa ikincisinin işlemi hata verir, stok eksiye düşmez.
    @Version
    private Long version;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // Bir ürünün birden fazla fotoğrafı ve seçeneği olabilir (bire-çok ilişki).
    // cascade = ALL: ürün kaydedilince/silinince fotoğrafları ve seçenekleri de kaydedilir/silinir.
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder ASC")
    private List<ProductImage> images = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ProductOption> options = new ArrayList<>();

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Section getSection() { return section; }
    public void setSection(Section section) { this.section = section; }
    public String getSubCategory() { return subCategory; }
    public void setSubCategory(String subCategory) { this.subCategory = subCategory; }
    public BigDecimal getBasePrice() { return basePrice; }
    public void setBasePrice(BigDecimal basePrice) { this.basePrice = basePrice; }
    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public boolean isDeleted() { return deleted; }
    public void setDeleted(boolean deleted) { this.deleted = deleted; }
    public Long getVersion() { return version; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public List<ProductImage> getImages() { return images; }
    public List<ProductOption> getOptions() { return options; }
}
