package com.mrc.backend.repository;

import com.mrc.backend.entity.Product;
import com.mrc.backend.entity.enums.Section;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    // Mağaza: sadece aktif ürünler, bölüme göre (FUAR / MOBILYA)
    List<Product> findBySectionAndActiveTrueOrderByCreatedAtDesc(Section section);
    List<Product> findByActiveTrueOrderByCreatedAtDesc();
    // Şirket paneli: silinmemiş bütün ürünler (gizlenenler dahil)
    List<Product> findByDeletedFalseOrderByCreatedAtDesc();
    // "Düşük stok" kartı için: stoğu belli bir sayının altındaki aktif ürün sayısı
    long countByActiveTrueAndStockLessThanEqual(int stock);
}
