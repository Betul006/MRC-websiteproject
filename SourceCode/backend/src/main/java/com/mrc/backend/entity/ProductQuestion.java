package com.mrc.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/*
 * Ürün sorusu. Hocanın 4. maddesi:
 * müşteri ürün sayfasında soru sorar, şirket "Mesajlar & Sorular" sekmesinden cevaplar.
 * Cevap boşsa soru "Cevap bekliyor", doluysa "Yanıtlandı" olarak görünür.
 */
@Entity
@Table(name = "product_questions")
public class ProductQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id")
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user; // soruyu soran müşteri

    @Column(nullable = false, length = 1000)
    private String question;

    @Column(length = 2000)
    private String answer; // şirketin cevabı (henüz cevaplanmadıysa null)

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime answeredAt;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }

    // Soru cevaplandı mı? (veritabanında sütun değil, hesaplanan bilgi)
    public boolean isAnswered() { return answer != null && !answer.isBlank(); }

    public Long getId() { return id; }
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getQuestion() { return question; }
    public void setQuestion(String question) { this.question = question; }
    public String getAnswer() { return answer; }
    public void setAnswer(String answer) { this.answer = answer; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getAnsweredAt() { return answeredAt; }
    public void setAnsweredAt(LocalDateTime answeredAt) { this.answeredAt = answeredAt; }
}
