package com.mrc.backend.repository;

import com.mrc.backend.entity.ProductQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductQuestionRepository extends JpaRepository<ProductQuestion, Long> {
    // Ürün sayfasında sadece cevaplanmış sorular herkese gösterilir
    List<ProductQuestion> findByProductIdAndAnswerIsNotNullOrderByCreatedAtDesc(Long productId);
    List<ProductQuestion> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<ProductQuestion> findAllByOrderByCreatedAtDesc();
    // Ürün silinirken: bu ürüne sorulmuş soru var mı?
    boolean existsByProductId(Long productId);
}
