package com.mrc.backend.dto;

import com.mrc.backend.entity.User;
import com.mrc.backend.entity.enums.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class UserDtos {
    private UserDtos() {}

    // Giriş yapan kullanıcının bilgisi (firebaseUid dışarı verilmez)
    public record Me(Long id, String fullName, String email, Role role) {
        public static Me from(User u) {
            return new Me(u.getId(), u.getFullName(), u.getEmail(), u.getRole());
        }
    }

    // Kayıt olduktan sonra ad soyad güncelleme formu
    public record UpdateNameRequest(@NotBlank(message = "Full name is required") @Size(max = 100) String fullName) {}
}
