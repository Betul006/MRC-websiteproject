package com.mrc.backend.controller;

import com.mrc.backend.dto.*;
import com.mrc.backend.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/*
 * ŞİRKET (ADMIN) PANELİ API'leri. Bütün adresler /api/company ile başlar.
 * Hocanın 5. maddesi: Ürün Ekle, Stok Güncelle ve Mesajları Yanıtlama burada.
 *
 * NOT: Paket 3'te Spring Security ile /api/company/** adreslerine SADECE COMPANY rolü erişebilecek.
 * Müşteri token'ıyla istek atılırsa 403 (yasak) dönecek. Yani koruma sadece frontend'de değil, backend'de de var.
 */
@RestController
@RequestMapping("/api/company")
public class CompanyController {

    private final StatsService statsService;
    private final ProductService productService;
    private final OrderService orderService;
    private final QuestionService questionService;
    private final ContactService contactService;
    private final AppointmentService appointmentService;
    private final OfferService offerService;
    private final JobService jobService;
    private final ProjectService projectService;
    private final ServiceTypeService serviceTypeService;
    private final FileStorageService fileStorageService;

    public CompanyController(StatsService statsService, ProductService productService, OrderService orderService,
                             QuestionService questionService, ContactService contactService,
                             AppointmentService appointmentService, OfferService offerService, JobService jobService,
                             ProjectService projectService, ServiceTypeService serviceTypeService,
                             FileStorageService fileStorageService) {
        this.statsService = statsService;
        this.productService = productService;
        this.orderService = orderService;
        this.questionService = questionService;
        this.contactService = contactService;
        this.appointmentService = appointmentService;
        this.offerService = offerService;
        this.jobService = jobService;
        this.projectService = projectService;
        this.serviceTypeService = serviceTypeService;
        this.fileStorageService = fileStorageService;
    }

    // Fotoğraf cevabı: kaydedilen dosyanın yolu
    public record UploadResult(String url) {}

    /*
     * Fotoğraf yükleme. folder = "products" ya da "projects".
     * Akış: 1) Panel fotoğrafı buraya gönderir  2) Sunucu kontrol edip kaydeder ve yolunu döndürür
     *       3) Panel bu yolu ürün/proje formuyla birlikte gönderir.
     * /api/company altında olduğu için SADECE şirket hesabı yükleyebilir.
     */
    @PostMapping(value = "/uploads", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public UploadResult upload(@RequestParam("file") MultipartFile file, @RequestParam("folder") String folder) {
        return new UploadResult(fileStorageService.store(file, folder));
    }

    // Üstteki 4 özet kartı
    @GetMapping("/stats")
    public StatsDto stats() {
        return statsService.stats();
    }

    // ---- Ürün Ekle / Stok Güncelle ----
    @GetMapping("/products")
    public List<ProductDtos.AdminRow> products() {
        return productService.adminList();
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductDtos.AdminRow createProduct(@Valid @RequestBody ProductDtos.CreateRequest req) {
        return productService.create(req);
    }

    // Edit formu için ürünün bütün bilgileri
    @GetMapping("/products/{id}")
    public ProductDtos.AdminDetail product(@PathVariable Long id) {
        return productService.adminDetail(id);
    }

    // Ürünü düzenle (ad, fiyat, stok, seçenekler, fotoğraflar)
    @PutMapping("/products/{id}")
    public ProductDtos.AdminRow updateProduct(@PathVariable Long id, @Valid @RequestBody ProductDtos.CreateRequest req) {
        return productService.update(id, req);
    }

    // Ürünü sil
    @DeleteMapping("/products/{id}")
    public ProductDtos.DeleteResult deleteProduct(@PathVariable Long id) {
        return productService.delete(id);
    }

    @PatchMapping("/products/{id}/stock")
    public ProductDtos.AdminRow updateStock(@PathVariable Long id, @Valid @RequestBody ProductDtos.StockUpdateRequest req) {
        return productService.updateStock(id, req.stock());
    }

    @PatchMapping("/products/{id}/active")
    public ProductDtos.AdminRow setActive(@PathVariable Long id, @RequestParam boolean value) {
        return productService.setActive(id, value);
    }

    // ---- Siparişler ----
    @GetMapping("/orders")
    public List<OrderDtos.OrderDto> orders() {
        return orderService.all();
    }

    @PatchMapping("/orders/{id}/status")
    public OrderDtos.OrderDto orderStatus(@PathVariable Long id, @Valid @RequestBody OrderDtos.StatusUpdateRequest req) {
        return orderService.updateStatus(id, req.status());
    }

    // ---- Mesajlar & Sorular ----
    @GetMapping("/questions")
    public List<QuestionDtos.Item> questions() {
        return questionService.all();
    }

    @PostMapping("/questions/{id}/answer")
    public QuestionDtos.Item answer(@PathVariable Long id, @Valid @RequestBody QuestionDtos.AnswerRequest req) {
        return questionService.answer(id, req.answer());
    }

    @GetMapping("/contact-messages")
    public List<ContactDtos.Item> contactMessages() {
        return contactService.all();
    }

    @PostMapping("/contact-messages/{id}/reply")
    public ContactDtos.Item reply(@PathVariable Long id, @Valid @RequestBody ContactDtos.ReplyRequest req) {
        return contactService.reply(id, req.reply());
    }

    // ---- Randevular ----
    @GetMapping("/appointments")
    public List<AppointmentDtos.Item> appointments() {
        return appointmentService.all();
    }

    @PostMapping("/appointments/{id}/approve")
    public AppointmentDtos.Item approve(@PathVariable Long id) {
        return appointmentService.decide(id, true);
    }

    @PostMapping("/appointments/{id}/reject")
    public AppointmentDtos.Item reject(@PathVariable Long id) {
        return appointmentService.decide(id, false);
    }

    // ---- Teklifler ----
    @GetMapping("/offers")
    public List<OfferDtos.OfferDto> offers() {
        return offerService.all();
    }

    @PostMapping("/offers/{id}/accept")
    public OfferDtos.OfferDto acceptOffer(@PathVariable Long id) {
        return offerService.companyAccept(id);
    }

    @PostMapping("/offers/{id}/counter")
    public OfferDtos.OfferDto counter(@PathVariable Long id, @Valid @RequestBody OfferDtos.MessageRequest req) {
        return offerService.companyCounter(id, req);
    }

    @PostMapping("/offers/{id}/messages")
    public OfferDtos.OfferDto offerMessage(@PathVariable Long id, @Valid @RequestBody OfferDtos.MessageRequest req) {
        return offerService.companyMessage(id, req);
    }

    @PostMapping("/offers/{id}/reject")
    public OfferDtos.OfferDto rejectOffer(@PathVariable Long id) {
        return offerService.companyReject(id);
    }

    // ---- İşlerim ----
    @GetMapping("/jobs")
    public List<JobDtos.Item> jobs() {
        return jobService.list();
    }

    @PostMapping("/jobs")
    @ResponseStatus(HttpStatus.CREATED)
    public JobDtos.Item createJob(@Valid @RequestBody JobDtos.SaveRequest req) {
        return jobService.save(null, req);
    }

    @PutMapping("/jobs/{id}")
    public JobDtos.Item updateJob(@PathVariable Long id, @Valid @RequestBody JobDtos.SaveRequest req) {
        return jobService.save(id, req);
    }

    @DeleteMapping("/jobs/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteJob(@PathVariable Long id) {
        jobService.delete(id);
    }

    // ---- Projeler ----
    @PostMapping("/projects")
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectDtos.Detail createProject(@Valid @RequestBody ProjectDtos.SaveRequest req) {
        return projectService.save(null, req);
    }

    @PutMapping("/projects/{id}")
    public ProjectDtos.Detail updateProject(@PathVariable Long id, @Valid @RequestBody ProjectDtos.SaveRequest req) {
        return projectService.save(id, req);
    }

    @DeleteMapping("/projects/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProject(@PathVariable Long id) {
        projectService.delete(id);
    }

    // ---- Fiyat Aralıkları ----
    @PostMapping("/service-types")
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceTypeDtos.Item createServiceType(@Valid @RequestBody ServiceTypeDtos.SaveRequest req) {
        return serviceTypeService.save(null, req);
    }

    @PutMapping("/service-types/{id}")
    public ServiceTypeDtos.Item updateServiceType(@PathVariable Long id, @Valid @RequestBody ServiceTypeDtos.SaveRequest req) {
        return serviceTypeService.save(id, req);
    }
}
