package com.mrc.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/*
 * İletişim sayfasındaki "Bize yazın" formundan gelen mesaj.
 * Şirket bunları "Mesajlar & Sorular" sekmesinde görür ve yanıtlayabilir.
 * Giriş yapmamış ziyaretçiler de yazabildiği için kullanıcıya bağlı değil; ad ve e-posta tutulur.
 */
@Entity
@Table(name = "contact_messages")
public class ContactMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false, length = 2000)
    private String message;

    @Column(length = 2000)
    private String reply; // şirketin yanıtı

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getReply() { return reply; }
    public void setReply(String reply) { this.reply = reply; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
