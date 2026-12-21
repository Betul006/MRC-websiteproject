package com.mrc.backend.dto;

import com.mrc.backend.entity.ServiceType;
import com.mrc.backend.entity.enums.Section;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public final class ServiceTypeDtos {
    private ServiceTypeDtos() {}

    public record Item(Long id, String name, Section section, BigDecimal minPrice, BigDecimal maxPrice,
                       BigDecimal examplePrice, String description) {
        public static Item from(ServiceType s) {
            return new Item(s.getId(), s.getName(), s.getSection(), s.getMinPrice(), s.getMaxPrice(),
                    s.getExamplePrice(), s.getDescription());
        }
    }

    // Şirket > Fiyat Aralıkları formu
    public record SaveRequest(
            @NotBlank @Size(max = 100) String name,
            @NotNull Section section,
            @NotNull @DecimalMin("1") BigDecimal minPrice,
            @NotNull @DecimalMin("1") BigDecimal maxPrice,
            @DecimalMin("1") BigDecimal examplePrice,
            @Size(max = 1000) String description) {}
}
