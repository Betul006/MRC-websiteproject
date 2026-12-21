package com.mrc.backend.dto;

import com.mrc.backend.entity.Offer;
import com.mrc.backend.entity.OfferMessage;
import com.mrc.backend.entity.enums.OfferStatus;
import com.mrc.backend.entity.enums.SenderType;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public final class OfferDtos {
    private OfferDtos() {}

    // Müşterinin yeni teklif formu
    public record CreateRequest(
            @NotNull Long serviceTypeId,
            @NotNull @DecimalMin(value = "1", message = "Offer must be at least $1")
            @DecimalMax(value = "10000000", message = "Offer is too high") BigDecimal price,
            @Size(max = 2000) String note) {}

    // Görüşmeye mesaj ya da karşı teklif ekleme (price boşsa sadece mesaj)
    public record MessageRequest(
            @NotBlank(message = "Message cannot be empty") @Size(max = 2000) String message,
            @DecimalMin(value = "1") @DecimalMax(value = "10000000") BigDecimal price) {}

    public record MessageDto(SenderType sender, String message, BigDecimal price, LocalDateTime createdAt) {
        public static MessageDto from(OfferMessage m) {
            return new MessageDto(m.getSender(), m.getMessage(), m.getPrice(), m.getCreatedAt());
        }
    }

    public record OfferDto(Long id, String serviceName, BigDecimal minPrice, BigDecimal maxPrice,
                           BigDecimal customerPrice, BigDecimal agreedPrice, String note, OfferStatus status,
                           String customerName, LocalDateTime createdAt, List<MessageDto> messages) {
        public static OfferDto from(Offer o) {
            return new OfferDto(o.getId(), o.getServiceType().getName(), o.getServiceType().getMinPrice(),
                    o.getServiceType().getMaxPrice(), o.getCustomerPrice(), o.getAgreedPrice(), o.getNote(),
                    o.getStatus(), o.getUser().getFullName(), o.getCreatedAt(),
                    o.getMessages().stream().map(MessageDto::from).toList());
        }
    }
}
