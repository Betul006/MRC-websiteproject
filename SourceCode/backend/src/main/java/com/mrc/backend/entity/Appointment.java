package com.mrc.backend.entity;

import com.mrc.backend.entity.enums.AppointmentStatus;
import com.mrc.backend.entity.enums.AppointmentType;
import com.mrc.backend.entity.enums.MeetingMode;
import jakarta.persistence.*;
import java.time.LocalDateTime;

/*
 * Randevu talebi (Randevu AI sayfası).
 * Müşteri tarih seçip talep oluşturur -> durum PENDING ("Onay bekliyor").
 * Şirket "Randevular" sekmesinden onaylayınca APPROVED olur ve müşterinin "Randevularım" kısmında görünür.
 */
@Entity
@Table(name = "appointments")
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AppointmentType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MeetingMode mode; // ONLINE ya da IN_PERSON (yüz yüze)

    @Column(nullable = false)
    private LocalDateTime dateTime; // randevunun günü ve saati

    @Column(length = 1000)
    private String note; // müşterinin ihtiyaç açıklaması (AI önerisi de bu metni kullanır)

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AppointmentStatus status;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public AppointmentType getType() { return type; }
    public void setType(AppointmentType type) { this.type = type; }
    public MeetingMode getMode() { return mode; }
    public void setMode(MeetingMode mode) { this.mode = mode; }
    public LocalDateTime getDateTime() { return dateTime; }
    public void setDateTime(LocalDateTime dateTime) { this.dateTime = dateTime; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
    public AppointmentStatus getStatus() { return status; }
    public void setStatus(AppointmentStatus status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
