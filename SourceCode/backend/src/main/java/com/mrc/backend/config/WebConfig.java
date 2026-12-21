package com.mrc.backend.config;

import com.mrc.backend.service.FileStorageService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.List;

/*
 * WEB AYARLARI
 * 1) CORS: React uygulaması farklı bir adreste (localhost:5173) çalışıyor.
 *    Tarayıcı güvenlik gereği farklı adresten gelen isteklere varsayılan olarak izin vermez.
 *    Burada SADECE kendi frontend adresimize izin veriyoruz (herkese "*" açmıyoruz).
 *    Bu ayarı Spring Security de kullanır (SecurityConfig içindeki cors(...)).
 * 2) /uploads/** adresi: uploads klasöründeki fotoğrafları tarayıcıya dosya olarak sunar.
 *    Örn. http://localhost:8080/uploads/products/abc.jpg -> uploads/products/abc.jpg dosyası
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final FileStorageService fileStorageService;

    public WebConfig(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:5173"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Sondaki "/" önemli: Spring klasör olduğunu bu şekilde anlar
        String location = fileStorageService.getRoot().toUri().toString();
        if (!location.endsWith("/")) location += "/";
        registry.addResourceHandler("/uploads/**").addResourceLocations(location);
    }
}
