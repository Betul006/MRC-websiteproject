package com.mrc.backend.entity;

import jakarta.persistence.*;

/*
 * Proje fotoğrafı (proje detayındaki kaydırmalı galerinin her bir fotoğrafı).
 * Fotoğraf dosyası "uploads" klasöründe, veritabanında sadece yolu var.
 */
@Entity
@Table(name = "project_images")
public class ProjectImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id")
    private Project project;

    @Column(nullable = false)
    private String url;

    private int sortOrder; // galerideki sırası

    public Long getId() { return id; }
    public Project getProject() { return project; }
    public void setProject(Project project) { this.project = project; }
    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
}
