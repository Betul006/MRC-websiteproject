package com.mrc.backend.dto;

import com.mrc.backend.entity.enums.AppointmentType;
import com.mrc.backend.entity.enums.MeetingMode;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;
import java.util.List;

/*
 * Yapay zeka özellikleri için DTO'lar: randevu tarih önerisi ve AI Asistan sohbeti.
 * Boyut sınırları (@Size) önemli: çok uzun metin gönderilip Groq kotası boşa harcanmasın.
 */
public final class AiDtos {
    private AiDtos() {}

    // Randevu sayfası > "Suggest a date with AI"
    public record SuggestRequest(
            @NotNull AppointmentType type,
            @NotNull MeetingMode mode,
            @Size(max = 500, message = "Please keep your note under 500 characters") String need) {}

    // Önerilen tek bir tarih + kısa açıklama
    public record Suggestion(LocalDateTime dateTime, String reason) {}

    // AI Asistan: sohbetteki tek bir mesaj. role sadece "user" ya da "assistant" olabilir.
    public record ChatMessage(
            @NotNull @Pattern(regexp = "user|assistant") String role,
            @NotBlank(message = "Message cannot be empty") @Size(max = 1000) String text) {}

    // Sohbetin son mesajları (en fazla 12)
    public record AssistantRequest(@NotEmpty @Size(max = 12) @Valid List<ChatMessage> messages) {}

    // Cevabın altındaki butonlar, örn. { label: "View Linea Table", to: "/product/1" }
    public record Link(String label, String to) {}

    public record AssistantReply(String reply, List<Link> links) {}
}
