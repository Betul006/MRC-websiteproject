package com.mrc.backend.service;

import com.mrc.backend.entity.User;
import com.mrc.backend.entity.enums.Role;
import com.mrc.backend.exception.ForbiddenException;
import com.mrc.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/*
 * Firebase kullanıcısını bizim "users" tablomuzla eşleştirir.
 *
 * Kurallar:
 * 1) Bu Firebase kullanıcısı tabloda varsa onu kullan.
 * 2) Yoksa ve e-postası şirket e-postasıysa (application.properties: app.company-email),
 *    önceden oluşturulmuş şirket kaydına bağla -> rolü COMPANY.
 * 3) Diğer herkes yeni bir CUSTOMER (müşteri) kaydı olarak eklenir.
 *
 * NOT: Siteden şirket hesabı açılamaz. Şirket hesabı Firebase panelinden elle oluşturuldu;
 * siteden kayıt olan herkes otomatik olarak müşteri olur. Rol isteğe bağlı olarak gönderilemez.
 */
@Service
public class UserService {

    private final UserRepository userRepository;
    private final String companyEmail;

    public UserService(UserRepository userRepository, @Value("${app.company-email}") String companyEmail) {
        this.userRepository = userRepository;
        this.companyEmail = companyEmail.trim().toLowerCase();
    }

    @Transactional
    public User syncFromToken(String uid, String email, String name) {
        var existing = userRepository.findByFirebaseUid(uid);
        if (existing.isPresent()) {
            return existing.get();
        }
        String normalizedEmail = email == null ? null : email.trim().toLowerCase();
        if (normalizedEmail == null) {
            throw new ForbiddenException("Accounts without an email address are not supported");
        }

        var byEmail = userRepository.findByEmail(normalizedEmail);
        if (byEmail.isPresent()) {
            User u = byEmail.get();
            // Sadece başlangıç verisindeki (seed) şirket kaydı ilk girişte Firebase hesabına bağlanır
            if (u.getFirebaseUid().startsWith("seed-") && normalizedEmail.equals(companyEmail)) {
                u.setFirebaseUid(uid);
                return u;
            }
            throw new ForbiddenException("This email is linked to another account");
        }

        User u = new User();
        u.setFirebaseUid(uid);
        u.setEmail(normalizedEmail);
        u.setFullName(name == null || name.isBlank() ? normalizedEmail.split("@")[0] : name.trim());
        u.setRole(Role.CUSTOMER); // siteden gelen herkes müşteri
        return userRepository.save(u);
    }

    // Kayıt olduktan sonra müşterinin ad soyadını kaydetmek için (Hesabım / Kayıt ol formu)
    @Transactional
    public User updateName(Long userId, String fullName) {
        User u = userRepository.findById(userId).orElseThrow();
        u.setFullName(fullName.trim());
        return u;
    }
}
