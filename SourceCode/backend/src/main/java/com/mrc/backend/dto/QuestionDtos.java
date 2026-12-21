package com.mrc.backend.dto;

import com.mrc.backend.entity.ProductQuestion;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public final class QuestionDtos {
    private QuestionDtos() {}

    // Müşterinin soru sorma formu
    public record AskRequest(@NotBlank(message = "Question cannot be empty") @Size(max = 1000) String question) {}

    // Şirketin cevap formu
    public record AnswerRequest(@NotBlank(message = "Answer cannot be empty") @Size(max = 2000) String answer) {}

    // Ürün sayfasında herkese görünen soru-cevap (soran kişinin bilgisi gösterilmez)
    public record PublicQuestion(Long id, String question, String answer, LocalDateTime createdAt) {
        public static PublicQuestion from(ProductQuestion q) {
            return new PublicQuestion(q.getId(), q.getQuestion(), q.getAnswer(), q.getCreatedAt());
        }
    }

    // Hesabım > Sorularım ve Şirket > Mesajlar & Sorular
    public record Item(Long id, Long productId, String productName, String customerName, String question,
                       String answer, boolean answered, LocalDateTime createdAt, LocalDateTime answeredAt) {
        public static Item from(ProductQuestion q) {
            return new Item(q.getId(), q.getProduct().getId(), q.getProduct().getName(), q.getUser().getFullName(),
                    q.getQuestion(), q.getAnswer(), q.isAnswered(), q.getCreatedAt(), q.getAnsweredAt());
        }
    }
}
