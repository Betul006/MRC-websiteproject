package com.mrc.backend.entity;

import com.mrc.backend.entity.enums.Section;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/*
 * Şirketin yaptığı projeler (Projeler sayfası ve proje detayı).
 * Örnek: "WorldFood Istanbul 2025", İstanbul, 2025, Gıda sektörü.
 * Bir projenin birden fazla fotoğrafı olur; detay sayfasında yana kaydırılarak gezilir.
 */
@Entity
@Table(name = "projects")
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Section section; // FUAR ya da MOBILYA

    private String fairName;  // fuar adı (mobilya projelerinde boş)
    private String sector;    // örn. "Gıda", "Endüstri"
    private String city;      // örn. "İstanbul"
    private Integer projectYear; // "year" bazı veritabanlarında ayrılmış kelime, bu yüzden projectYear

    @Column(length = 3000)
    private String description;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder ASC")
    private List<ProjectImage> images = new ArrayList<>();

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public Section getSection() { return section; }
    public void setSection(Section section) { this.section = section; }
    public String getFairName() { return fairName; }
    public void setFairName(String fairName) { this.fairName = fairName; }
    public String getSector() { return sector; }
    public void setSector(String sector) { this.sector = sector; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public Integer getProjectYear() { return projectYear; }
    public void setProjectYear(Integer projectYear) { this.projectYear = projectYear; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public List<ProjectImage> getImages() { return images; }
}
