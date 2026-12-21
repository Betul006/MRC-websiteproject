package com.mrc.backend.service;

import com.mrc.backend.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

/*
 * FOTOĞRAF YÜKLEME SERVİSİ
 * Şirket panelinden yüklenen ürün ve proje fotoğraflarını sunucudaki "uploads" klasörüne kaydeder.
 * Veritabanına fotoğrafın kendisi değil, sadece yolu yazılır (örn. /uploads/products/3f2a...jpg).
 *
 * GÜVENLİK KONTROLLERİ (neden var?):
 * 1) Boyut sınırı (5 MB): sunucunun diski çok büyük dosyalarla doldurulamasın.
 * 2) Sadece JPG / PNG / WEBP: başka dosya türü (örn. .exe, .html) yüklenemesin.
 * 3) İçerik kontrolü ("magic bytes"): sadece dosya adına/uzantısına güvenmiyoruz,
 *    dosyanın ilk baytlarına bakıp gerçekten resim mi diye kontrol ediyoruz.
 * 4) Dosya adı UUID: kullanıcının verdiği ad KULLANILMAZ. Böylece "../../" gibi adlarla
 *    başka klasöre yazma (path traversal) ya da başka bir dosyanın üzerine yazma yapılamaz.
 */
@Service
public class FileStorageService {

    private static final long MAX_SIZE = 5 * 1024 * 1024; // 5 MB
    private static final Set<String> FOLDERS = Set.of("products", "projects"); // izin verilen alt klasörler

    private final Path root;

    // Klasör yolu application.properties'teki app.upload-dir'den gelir; yazılmamışsa "uploads" kullanılır
    public FileStorageService(@Value("${app.upload-dir:uploads}") String uploadDir) {
        this.root = Path.of(uploadDir).toAbsolutePath().normalize();
    }

    public Path getRoot() {
        return root;
    }

    // Dosyayı kaydeder ve tarayıcının açabileceği yolu döndürür
    public String store(MultipartFile file, String folder) {
        if (!FOLDERS.contains(folder)) {
            throw new BadRequestException("Invalid upload folder");
        }
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please choose a photo");
        }
        if (file.getSize() > MAX_SIZE) {
            throw new BadRequestException("Photo must be smaller than 5 MB");
        }

        String extension;
        try (InputStream in = file.getInputStream()) {
            extension = detectImageType(in.readNBytes(12));
        } catch (IOException e) {
            throw new BadRequestException("The photo could not be read");
        }
        if (extension == null) {
            throw new BadRequestException("Only JPG, PNG or WEBP photos can be uploaded");
        }

        String fileName = UUID.randomUUID() + "." + extension;
        Path dir = root.resolve(folder);
        Path target = dir.resolve(fileName).normalize();
        // Son bir kontrol: hedef yol gerçekten uploads klasörünün içinde mi?
        if (!target.startsWith(root)) {
            throw new BadRequestException("Invalid file path");
        }
        try {
            Files.createDirectories(dir);
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException e) {
            throw new IllegalStateException("Photo could not be saved", e);
        }
        return "/uploads/" + folder + "/" + fileName;
    }

    /*
     * Dosyanın ilk baytlarına bakarak gerçek türünü bulur.
     * JPG: FF D8 FF ile başlar. PNG: 89 50 4E 47 ile başlar. WEBP: "RIFF" .... "WEBP".
     * Hiçbiri değilse null döner (dosya reddedilir).
     */
    private String detectImageType(byte[] b) {
        if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
            return "jpg";
        }
        if (b.length >= 4 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') {
            return "png";
        }
        if (b.length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
            return "webp";
        }
        return null;
    }

    /*
     * Fotoğraf dosyasını siler (ürün/proje silinince ya da fotoğraf formdan çıkarılınca).
     * Sadece uploads klasörünün İÇİNDEKİ dosyalar silinebilir; başka bir yol gelirse hiçbir şey yapılmaz.
     */
    public void delete(String url) {
        if (url == null || !url.startsWith("/uploads/")) {
            return;
        }
        Path file = root.resolve(url.substring("/uploads/".length())).normalize();
        if (!file.startsWith(root)) {
            return;
        }
        try {
            Files.deleteIfExists(file);
        } catch (IOException e) {
            // Dosya silinemezse işlemi durdurmuyoruz; sadece diskte gereksiz bir dosya kalır
        }
    }
}
