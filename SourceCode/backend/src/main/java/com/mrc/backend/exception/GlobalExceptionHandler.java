package com.mrc.backend.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

/*
 * EXCEPTION HANDLING (hata yönetimi)
 * @RestControllerAdvice: bütün Controller'larda oluşan hataları TEK YERDE yakalar.
 * Böylece her Controller'da try-catch yazmayız ve frontend her hatada aynı biçimde cevap alır.
 *
 * NOT: Beklenmeyen hatalarda kullanıcıya teknik detay (stack trace) gösterilmez,
 * sadece genel bir mesaj gider; detay sunucu loguna yazılır. Bu bir güvenlik önlemidir.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<ErrorResponse> notFound(NotFoundException e) {
        return build(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ErrorResponse> badRequest(BadRequestException e) {
        return build(HttpStatus.BAD_REQUEST, e.getMessage());
    }

    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ErrorResponse> unauthorized(UnauthorizedException e) {
        return build(HttpStatus.UNAUTHORIZED, e.getMessage());
    }

    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<ErrorResponse> forbidden(ForbiddenException e) {
        return build(HttpStatus.FORBIDDEN, e.getMessage());
    }

    // DTO'daki @NotBlank, @Min gibi kurallara uymayan istekler buraya düşer
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> validation(MethodArgumentNotValidException e) {
        Map<String, String> fields = new LinkedHashMap<>();
        e.getBindingResult().getFieldErrors().forEach(f -> fields.put(f.getField(), f.getDefaultMessage()));
        ErrorResponse body = new ErrorResponse(400, "Please check the form fields", LocalDateTime.now(), fields);
        return ResponseEntity.badRequest().body(body);
    }

    // İki kişi aynı anda aynı ürünün son stoğunu almaya çalışırsa (@Version) buraya düşer
    @ExceptionHandler(OptimisticLockingFailureException.class)
    public ResponseEntity<ErrorResponse> conflict(OptimisticLockingFailureException e) {
        return build(HttpStatus.CONFLICT, "The product was just updated, please try again");
    }

    // Yüklenen dosya application.properties'teki sınırdan büyükse (413 = içerik çok büyük)
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorResponse> tooLarge(MaxUploadSizeExceededException e) {
        return build(HttpStatus.CONTENT_TOO_LARGE, "Photo must be smaller than 5 MB");
    }

    // Diğer bütün beklenmeyen hatalar
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> other(Exception e) {
        // Spring'in kendi hataları (yanlış adres, bozuk JSON, yanlış parametre tipi...) kendi durum kodunu taşır:
        // örn. olmayan adres -> 404, bozuk JSON -> 400. Bunları 500'e çevirmeden olduğu gibi döndürüyoruz.
        if (e instanceof org.springframework.web.ErrorResponse springError) {
            int code = springError.getStatusCode().value();
            return ResponseEntity.status(code).body(ErrorResponse.of(code, "The request could not be processed"));
        }
        log.error("Beklenmeyen hata", e);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "An unexpected error occurred");
    }

    private ResponseEntity<ErrorResponse> build(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(ErrorResponse.of(status.value(), message));
    }
}
