package com.mrc.backend.service;

import com.mrc.backend.dto.QuestionDtos;
import com.mrc.backend.entity.Product;
import com.mrc.backend.entity.ProductQuestion;
import com.mrc.backend.exception.NotFoundException;
import com.mrc.backend.repository.ProductQuestionRepository;
import com.mrc.backend.repository.ProductRepository;
import com.mrc.backend.security.CurrentUserProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/*
 * Ürün soru-cevap (hocanın 4. maddesi).
 */
@Service
public class QuestionService {

    private final ProductQuestionRepository questionRepository;
    private final ProductRepository productRepository;
    private final CurrentUserProvider currentUser;

    public QuestionService(ProductQuestionRepository questionRepository, ProductRepository productRepository,
                           CurrentUserProvider currentUser) {
        this.questionRepository = questionRepository;
        this.productRepository = productRepository;
        this.currentUser = currentUser;
    }

    // Müşteri ürün sayfasından soru sorar
    @Transactional
    public QuestionDtos.Item ask(Long productId, String question) {
        Product product = productRepository.findById(productId)
                .filter(Product::isActive)
                .orElseThrow(() -> new NotFoundException("Product not found"));
        ProductQuestion q = new ProductQuestion();
        q.setProduct(product);
        q.setUser(currentUser.getCurrentUser());
        q.setQuestion(question.trim());
        return QuestionDtos.Item.from(questionRepository.save(q));
    }

    // Hesabım > Sorularım
    @Transactional(readOnly = true)
    public List<QuestionDtos.Item> myQuestions() {
        Long userId = currentUser.getCurrentUser().getId();
        return questionRepository.findByUserIdOrderByCreatedAtDesc(userId).stream().map(QuestionDtos.Item::from).toList();
    }

    // ---- Şirket > Mesajlar & Sorular ----
    @Transactional(readOnly = true)
    public List<QuestionDtos.Item> all() {
        return questionRepository.findAllByOrderByCreatedAtDesc().stream().map(QuestionDtos.Item::from).toList();
    }

    // Şirket cevap verir; cevap ürün sayfasında ve müşterinin "Sorularım" kısmında görünür
    @Transactional
    public QuestionDtos.Item answer(Long id, String answer) {
        ProductQuestion q = questionRepository.findById(id).orElseThrow(() -> new NotFoundException("Question not found"));
        q.setAnswer(answer.trim());
        q.setAnsweredAt(LocalDateTime.now());
        return QuestionDtos.Item.from(q);
    }
}
