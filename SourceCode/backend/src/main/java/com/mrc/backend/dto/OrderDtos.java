package com.mrc.backend.dto;

import com.mrc.backend.entity.Order;
import com.mrc.backend.entity.OrderItem;
import com.mrc.backend.entity.enums.OrderStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public final class OrderDtos {
    private OrderDtos() {}

    /*
     * Sepetteki bir satır. NOT: Burada FİYAT ALANI YOK.
     * Müşteri sadece hangi ürünü, hangi seçenekleri ve kaç adet istediğini söyler; fiyatı sunucu hesaplar.
     */
    public record CartItem(
            @NotNull Long productId,
            List<Long> optionIds,
            @NotNull @Min(value = 1, message = "Quantity must be at least 1") @Max(value = 20, message = "You can order at most 20 of one product") Integer quantity) {}

    public record CreateRequest(
            @NotEmpty(message = "Cart is empty") @Size(max = 20) @Valid List<CartItem> items,
            @NotNull @Valid PaymentRequest payment) {}

    public record ItemDto(String productName, String selectedOptions, int quantity,
                          BigDecimal unitPrice, BigDecimal lineTotal) {
        public static ItemDto from(OrderItem i) {
            return new ItemDto(i.getProductName(), i.getSelectedOptions(), i.getQuantity(), i.getUnitPrice(), i.getLineTotal());
        }
    }

    // İşlem geçmişi satırı: tarih, ürünler, toplam, durum
    public record OrderDto(Long id, String orderNo, LocalDateTime createdAt, OrderStatus status,
                           BigDecimal totalAmount, String customerName, List<ItemDto> items) {
        public static OrderDto from(Order o) {
            return new OrderDto(o.getId(), "MRC-" + (1000 + o.getId()), o.getCreatedAt(), o.getStatus(),
                    o.getTotalAmount(), o.getUser().getFullName(),
                    o.getItems().stream().map(ItemDto::from).toList());
        }
    }

    public record StatusUpdateRequest(@NotNull OrderStatus status) {}
}
