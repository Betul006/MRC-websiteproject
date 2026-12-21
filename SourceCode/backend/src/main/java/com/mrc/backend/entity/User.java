package com.mrc.backend.entity;

import com.mrc.backend.entity.enums.Role;
import jakarta.persistence.*;
import java.time.LocalDateTime;

/*
 * ENTITY KATMANI
 * Entity = veritabanındaki bir TABLONUN Java'daki karşılığı.
 * Bu sınıftaki her alan, "users" tablosunda bir sütun olur.
 * Tabloyu biz SQL ile yazmıyoruz; Hibernate bu sınıfa bakıp tabloyu kendisi oluşturuyor
 * (application.properties'teki ddl-auto=update sayesinde).
 *
 * NOT: Şifreler bu tabloda YOK. Giriş ve şifre işini Firebase yapıyor;
 * biz sadece Firebase'in verdiği kimlik numarasını (firebaseUid) ve rolü tutuyoruz.
 */
@Entity
@Table(name = "users") // "user" PostgreSQL'de ayrılmış bir kelime olduğu için tablo adı "users"
public class User {

    @Id // birincil anahtar (primary key)
    @GeneratedValue(strategy = GenerationType.IDENTITY) // id'yi veritabanı otomatik artırır: 1, 2, 3...
    private Long id;

    @Column(nullable = false, unique = true) // her Firebase hesabı sadece bir kez kaydedilebilir
    private String firebaseUid;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    @Enumerated(EnumType.STRING) // rol veritabanına "CUSTOMER" / "COMPANY" yazısı olarak kaydedilir
    @Column(nullable = false)
    private Role role;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // Kayıt veritabanına ilk eklenmeden hemen önce çalışır: oluşturulma tarihini otomatik doldurur
    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }

    // ---- Getter / Setter (alanlara dışarıdan güvenli erişim) ----
    public Long getId() { return id; }
    public String getFirebaseUid() { return firebaseUid; }
    public void setFirebaseUid(String firebaseUid) { this.firebaseUid = firebaseUid; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
