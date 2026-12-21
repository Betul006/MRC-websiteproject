package com.mrc.backend.entity;

import com.mrc.backend.entity.enums.Section;
import jakarta.persistence.*;
import java.math.BigDecimal;

/*
 * Özel iş türü ve fiyat aralığı (Şirket > Fiyat Aralıkları).
 * Örnek: "Fuar standı", min 80.000 TL, max 150.000 TL, örnek fiyat 95.000 TL.
 * Müşteri "Teklif Ver" sayfasında bu aralığı görür ve teklifini buna göre verir.
 */
@Entity
@Table(name = "service_types")
public class ServiceType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Section section;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal minPrice;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal maxPrice;

    @Column(precision = 12, scale = 2)
    private BigDecimal examplePrice; // şirketin önerdiği örnek fiyat (müşteri doğrudan kabul edebilir)

    @Column(length = 1000)
    private String description;

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Section getSection() { return section; }
    public void setSection(Section section) { this.section = section; }
    public BigDecimal getMinPrice() { return minPrice; }
    public void setMinPrice(BigDecimal minPrice) { this.minPrice = minPrice; }
    public BigDecimal getMaxPrice() { return maxPrice; }
    public void setMaxPrice(BigDecimal maxPrice) { this.maxPrice = maxPrice; }
    public BigDecimal getExamplePrice() { return examplePrice; }
    public void setExamplePrice(BigDecimal examplePrice) { this.examplePrice = examplePrice; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
