package com.mrc.backend.controller;

import com.mrc.backend.dto.ProductDtos;
import com.mrc.backend.dto.QuestionDtos;
import com.mrc.backend.entity.enums.Section;
import com.mrc.backend.service.ProductService;
import com.mrc.backend.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/*
 * CONTROLLER KATMANI
 * Controller = frontend'den gelen HTTP isteklerini karşılayan katman (REST API).
 * İş mantığı YAZMAZ; isteği alır, DTO'yu doğrular (@Valid) ve Service'e iletir.
 *
 * @RestController: bu sınıfın metotları JSON döndürür
 * @RequestMapping("/api/products"): bu sınıftaki bütün adresler /api/products ile başlar
 * @GetMapping = veri okuma, @PostMapping = yeni kayıt, @PatchMapping = kısmi güncelleme
 */
@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;
    private final QuestionService questionService;

    public ProductController(ProductService productService, QuestionService questionService) {
        this.productService = productService;
        this.questionService = questionService;
    }

    // GET /api/products?section=MOBILYA  -> Mağaza listesi (herkese açık)
    @GetMapping
    public List<ProductDtos.Summary> list(@RequestParam(required = false) Section section) {
        return productService.list(section);
    }

    // GET /api/products/5  -> Ürün detayı (herkese açık)
    @GetMapping("/{id}")
    public ProductDtos.Detail detail(@PathVariable Long id) {
        return productService.detail(id);
    }

    // POST /api/products/5/questions  -> Ürün hakkında soru sor (giriş gerekli)
    @PostMapping("/{id}/questions")
    @ResponseStatus(HttpStatus.CREATED)
    public QuestionDtos.Item ask(@PathVariable Long id, @Valid @RequestBody QuestionDtos.AskRequest req) {
        return questionService.ask(id, req.question());
    }
}
