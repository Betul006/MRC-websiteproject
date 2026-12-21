package com.mrc.backend.service;

import com.mrc.backend.dto.ProductDtos;
import com.mrc.backend.dto.QuestionDtos;
import com.mrc.backend.entity.Product;
import com.mrc.backend.entity.ProductImage;
import com.mrc.backend.entity.ProductOption;
import com.mrc.backend.entity.enums.Section;
import com.mrc.backend.exception.NotFoundException;
import com.mrc.backend.repository.OrderItemRepository;
import com.mrc.backend.repository.ProductQuestionRepository;
import com.mrc.backend.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/*
 * SERVICE KATMANI
 * Service = iş mantığının (kuralların) yazıldığı katman.
 * Controller isteği alır ve Service'e verir; Service kuralları uygular ve Repository ile veritabanına gider.
 *
 * @Transactional: metodun içindeki bütün veritabanı işlemleri tek bir bütün gibi çalışır.
 * Ortada hata olursa hepsi geri alınır (rollback). readOnly = true: sadece okuma yapılan metotlar.
 */
@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductQuestionRepository questionRepository;
    private final OrderItemRepository orderItemRepository;
    private final FileStorageService fileStorageService;

    // Constructor injection: Spring ihtiyaç duyulan Repository'leri otomatik olarak buraya verir
    public ProductService(ProductRepository productRepository, ProductQuestionRepository questionRepository,
                          OrderItemRepository orderItemRepository, FileStorageService fileStorageService) {
        this.productRepository = productRepository;
        this.questionRepository = questionRepository;
        this.orderItemRepository = orderItemRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional(readOnly = true)
    public List<ProductDtos.Summary> list(Section section) {
        List<Product> products = (section == null)
                ? productRepository.findByActiveTrueOrderByCreatedAtDesc()
                : productRepository.findBySectionAndActiveTrueOrderByCreatedAtDesc(section);
        return products.stream().map(ProductDtos.Summary::from).toList();
    }

    @Transactional(readOnly = true)
    public ProductDtos.Detail detail(Long id) {
        Product p = productRepository.findById(id)
                .filter(Product::isActive)
                .orElseThrow(() -> new NotFoundException("Product not found"));
        List<QuestionDtos.PublicQuestion> questions = questionRepository
                .findByProductIdAndAnswerIsNotNullOrderByCreatedAtDesc(id)
                .stream().map(QuestionDtos.PublicQuestion::from).toList();
        return ProductDtos.Detail.from(p, questions);
    }

    // ---- Şirket paneli ----

    @Transactional(readOnly = true)
    public List<ProductDtos.AdminRow> adminList() {
        return productRepository.findByDeletedFalseOrderByCreatedAtDesc().stream().map(ProductDtos.AdminRow::from).toList();
    }

    // Edit formunu doldurmak için ürünün bütün bilgileri
    @Transactional(readOnly = true)
    public ProductDtos.AdminDetail adminDetail(Long id) {
        return ProductDtos.AdminDetail.from(findEditable(id));
    }

    // Ürün Ekle sekmesi (hocanın 5. maddesi)
    @Transactional
    public ProductDtos.AdminRow create(ProductDtos.CreateRequest req) {
        Product p = new Product();
        applyForm(p, req);
        return ProductDtos.AdminRow.from(productRepository.save(p));
    }

    /*
     * Ürünü düzenle (Update Stock > Edit). Ad, fiyat, stok, açıklama, kategori, seçenekler ve fotoğraflar değişebilir.
     * NOT: Eski siparişler etkilenmez, çünkü sipariş satırı ürünün o anki adını ve fiyatını kendi içinde saklıyor.
     */
    @Transactional
    public ProductDtos.AdminRow update(Long id, ProductDtos.CreateRequest req) {
        Product p = findEditable(id);
        List<String> oldImages = p.getImages().stream().map(ProductImage::getUrl).toList();
        applyForm(p, req);
        // Formdan çıkarılan fotoğrafların dosyalarını da sil (uploads klasörü boşuna dolmasın)
        List<String> newImages = req.images() == null ? List.of() : req.images();
        oldImages.stream().filter(url -> !newImages.contains(url)).forEach(fileStorageService::delete);
        return ProductDtos.AdminRow.from(p);
    }

    /*
     * Ürünü sil.
     * - Ürün hiç sipariş edilmemişse ve sorusu yoksa: veritabanından tamamen silinir (fotoğraf dosyalarıyla birlikte).
     * - Sipariş ya da soru geçmişi varsa: "deleted" olarak işaretlenir. Panelden ve mağazadan kalkar ama
     *   müşterinin İşlem Geçmişi bozulmaz (hocanın 3. maddesi: geçmiş siparişler tarihleriyle görünmeli).
     */
    @Transactional
    public ProductDtos.DeleteResult delete(Long id) {
        Product p = findEditable(id);
        boolean hasHistory = orderItemRepository.existsByProductId(id) || questionRepository.existsByProductId(id);
        if (hasHistory) {
            p.setDeleted(true);
            p.setActive(false);
            return new ProductDtos.DeleteResult(false);
        }
        List<String> images = p.getImages().stream().map(ProductImage::getUrl).toList();
        productRepository.delete(p); // cascade: seçenekleri ve fotoğraf kayıtları da silinir
        images.forEach(fileStorageService::delete);
        return new ProductDtos.DeleteResult(true);
    }

    // Stok Güncelle sekmesi (hocanın 5. maddesi)
    @Transactional
    public ProductDtos.AdminRow updateStock(Long id, int stock) {
        Product p = findEditable(id);
        p.setStock(stock);
        return ProductDtos.AdminRow.from(p); // @Transactional sayesinde değişiklik metot bitince otomatik kaydedilir
    }

    // Ürünü mağazada gizler/gösterir (silmeden geçici olarak kaldırmak için)
    @Transactional
    public ProductDtos.AdminRow setActive(Long id, boolean active) {
        Product p = findEditable(id);
        p.setActive(active);
        return ProductDtos.AdminRow.from(p);
    }

    // ---- yardımcı metotlar ----

    // Silinmiş ürün düzenlenemez
    private Product findEditable(Long id) {
        return productRepository.findById(id)
                .filter(p -> !p.isDeleted())
                .orElseThrow(() -> new NotFoundException("Product not found"));
    }

    // Formdaki bilgileri ürüne yazar (Ürün Ekle ve Edit ortak kullanır)
    private void applyForm(Product p, ProductDtos.CreateRequest req) {
        p.setName(req.name().trim());
        p.setDescription(req.description());
        p.setSection(req.section());
        p.setSubCategory(req.subCategory());
        p.setBasePrice(req.basePrice());
        p.setStock(req.stock());

        // Seçenekler: id'si gelen mevcut seçenek güncellenir, id'siz gelen yeni eklenir, formda olmayan silinir
        Map<Long, ProductOption> existing = new HashMap<>();
        p.getOptions().forEach(o -> existing.put(o.getId(), o));
        List<ProductOption> keep = new ArrayList<>();
        if (req.options() != null) {
            for (ProductDtos.OptionRequest o : req.options()) {
                ProductOption opt = (o.id() == null) ? null : existing.get(o.id());
                if (opt == null) {
                    opt = new ProductOption();
                    opt.setProduct(p);
                }
                opt.setGroupName(o.groupName().trim());
                opt.setValue(o.value().trim());
                opt.setExtraPrice(o.extraPrice());
                keep.add(opt);
            }
        }
        p.getOptions().removeIf(o -> !keep.contains(o)); // orphanRemoval: listeden çıkan seçenek veritabanından silinir
        keep.stream().filter(o -> !p.getOptions().contains(o)).forEach(p.getOptions()::add);

        // Fotoğraflar: formdaki sırayla yeniden yazılır (0 = kapak fotoğrafı)
        p.getImages().clear();
        if (req.images() != null) {
            for (int i = 0; i < req.images().size(); i++) {
                ProductImage img = new ProductImage();
                img.setProduct(p);
                img.setUrl(req.images().get(i));
                img.setSortOrder(i);
                p.getImages().add(img);
            }
        }
    }
}
