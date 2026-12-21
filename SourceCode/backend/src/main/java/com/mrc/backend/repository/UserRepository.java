package com.mrc.backend.repository;

import com.mrc.backend.entity.User;
import com.mrc.backend.entity.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

/*
 * REPOSITORY KATMANI
 * Repository = veritabanıyla konuşan katman. Sadece interface yazıyoruz, kodunu Spring Data JPA kendisi üretiyor.
 * JpaRepository<User, Long>: User tablosu, id tipi Long. save, findById, findAll, delete gibi metotlar hazır gelir.
 *
 * NOT: "findByEmail" gibi metot adlarından Spring SQL sorgusunu kendisi oluşturur
 * (SELECT * FROM users WHERE email = ?). Sorgular parametreli olduğu için SQL injection'a karşı güvenlidir.
 */
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByFirebaseUid(String firebaseUid);
    Optional<User> findByEmail(String email);
    Optional<User> findFirstByRole(Role role);
}
