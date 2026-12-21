package com.mrc.backend.dto;

import com.mrc.backend.entity.ContactMessage;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public final class ContactDtos {
    private ContactDtos() {}

    // İletişim > "Bize yazın" formu
    public record SendRequest(
            @NotBlank(message = "Full name is required") @Size(max = 100) String fullName,
            @NotBlank @Email(message = "Enter a valid email") String email,
            @NotBlank(message = "Message cannot be empty") @Size(max = 2000) String message) {}

    public record ReplyRequest(@NotBlank(message = "Reply cannot be empty") @Size(max = 2000) String reply) {}

    public record Item(Long id, String fullName, String email, String message, String reply, LocalDateTime createdAt) {
        public static Item from(ContactMessage m) {
            return new Item(m.getId(), m.getFullName(), m.getEmail(), m.getMessage(), m.getReply(), m.getCreatedAt());
        }
    }
}
