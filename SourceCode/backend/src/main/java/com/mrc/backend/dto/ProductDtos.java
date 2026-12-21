package com.mrc.backend.dto;

import com.mrc.backend.entity.Product;
import com.mrc.backend.entity.ProductImage;
import com.mrc.backend.entity.ProductOption;
import com.mrc.backend.entity.enums.Section;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

/*
 * Ürünle ilgili bütün DTO'lar bu dosyada toplanmıştır (her biri bir "record").
 * record = sadece veri taşıyan, değiştirilemeyen kısa sınıf (Java 16+).
 */
public final class ProductDtos {
    private ProductDtos() {}

    // Mağaza listesindeki kart: fotoğraf, ad, fiyat, stok
    public record Summary(Long id, String name, Section section, String subCategory,
                          BigDecimal basePrice, int stock, boolean inStock, String coverImage) {
        public static Summary from(Product p) {
            String cover = p.getImages().isEmpty() ? null : p.getImages().get(0).getUrl();
            return new Summary(p.getId(), p.getName(), p.getSection(), p.getSubCategory(),
                    p.getBasePrice(), p.getStock(), p.getStock() > 0, cover);
        }
    }

    public record OptionDto(Long id, String groupName, String value, BigDecimal extraPrice) {
        public static OptionDto from(ProductOption o) {
            return new OptionDto(o.getId(), o.getGroupName(), o.getValue(), o.getExtraPrice());
        }
    }

    // Ürün detay sayfası: fotoğraflar, seçenekler ve cevaplanmış sorular
    public record Detail(Long id, String name, String description, Section section, String subCategory,
                         BigDecimal basePrice, int stock, boolean inStock, List<String> images,
                         List<OptionDto> options, List<QuestionDtos.PublicQuestion> questions) {
        public static Detail from(Product p, List<QuestionDtos.PublicQuestion> questions) {
            return new Detail(p.getId(), p.getName(), p.getDescription(), p.getSection(), p.getSubCategory(),
                    p.getBasePrice(), p.getStock(), p.getStock() > 0,
                    p.getImages().stream().map(ProductImage::getUrl).toList(),
                    p.getOptions().stream().map(OptionDto::from).toList(),
                    questions);
        }
    }

    // ---- Şirket paneli: "Ürün Ekle" ve "Edit" formu (ikisi aynı formu kullanır) ----
    // id: düzenlemede mevcut seçeneğin numarası (yeni seçenekte boş gelir)
    public record OptionRequest(
            @NotBlank(message = "Option group is required") String groupName,
            @NotBlank(message = "Option value is required") String value,
            @NotNull @DecimalMin(value = "0", message = "Extra price cannot be negative") BigDecimal extraPrice,
            Long id) {}

    public record CreateRequest(
            @NotBlank(message = "Product name is required") @Size(max = 120) String name,
            @Size(max = 2000) String description,
            @NotNull(message = "Category is required") Section section,
            @Size(max = 60) String subCategory,
            @NotNull @DecimalMin(value = "1", message = "Price must be at least $1")
            @DecimalMax(value = "10000000", message = "Price is too high") BigDecimal basePrice,
            @NotNull @Min(value = 0, message = "Stock cannot be negative") @Max(value = 100000) Integer stock,
            @Valid List<OptionRequest> options,
            // Önce fotoğraflar /api/company/uploads ile yüklenir, burada sadece dönen yollar gönderilir.
            // @Pattern: sadece bizim uploads klasörümüzdeki yollar kabul edilir (başka sitelerin adresi yazılamaz).
            @Size(max = 10, message = "You can add at most 10 photos")
            List<@Pattern(regexp = UPLOAD_PATH, message = "Invalid photo path") String> images) {}

    // İzin verilen fotoğraf yolları:
    //  - panelden yüklenen: /uploads/products/<uuid>.jpg|png|webp
    //  - frontend/public/images klasörüne elle konan: /images/oak-bench-1.jpg (sadece harf, rakam, - ve _)
    public static final String UPLOAD_PATH =
            "^(/uploads/products/[a-f0-9\\-]{36}|/images/[A-Za-z0-9_\\-]+)\\.(jpg|jpeg|png|webp)$";

    // ---- Şirket paneli: "Stok Güncelle" ----
    public record StockUpdateRequest(
            @NotNull @Min(value = 0, message = "Stock cannot be negative") @Max(value = 100000) Integer stock) {}

    // Şirket panelindeki ürün tablosu satırı
    public record AdminRow(Long id, String name, Section section, String subCategory,
                           BigDecimal basePrice, int stock, boolean active, String coverImage) {
        public static AdminRow from(Product p) {
            String cover = p.getImages().isEmpty() ? null : p.getImages().get(0).getUrl();
            return new AdminRow(p.getId(), p.getName(), p.getSection(), p.getSubCategory(),
                    p.getBasePrice(), p.getStock(), p.isActive(), cover);
        }
    }

    // Şirket paneli > Edit: formu doldurmak için ürünün bütün bilgileri
    public record AdminDetail(Long id, String name, String description, Section section, String subCategory,
                              BigDecimal basePrice, int stock, boolean active, List<String> images,
                              List<OptionDto> options) {
        public static AdminDetail from(Product p) {
            return new AdminDetail(p.getId(), p.getName(), p.getDescription(), p.getSection(), p.getSubCategory(),
                    p.getBasePrice(), p.getStock(), p.isActive(),
                    p.getImages().stream().map(ProductImage::getUrl).toList(),
                    p.getOptions().stream().map(OptionDto::from).toList());
        }
    }

    // Silme sonucu: true = tamamen silindi, false = geçmişi olduğu için arşivlendi (panelden ve mağazadan kalktı)
    public record DeleteResult(boolean removedCompletely) {}
}
