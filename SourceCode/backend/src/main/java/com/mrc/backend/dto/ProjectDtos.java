package com.mrc.backend.dto;

import com.mrc.backend.entity.Project;
import com.mrc.backend.entity.ProjectImage;
import com.mrc.backend.entity.enums.Section;
import jakarta.validation.constraints.*;

import java.util.List;

public final class ProjectDtos {
    private ProjectDtos() {}

    // Projeler sayfasındaki kart
    public record Summary(Long id, String title, Section section, String fairName, String sector,
                          String city, Integer year, String coverImage) {
        public static Summary from(Project p) {
            String cover = p.getImages().isEmpty() ? null : p.getImages().get(0).getUrl();
            return new Summary(p.getId(), p.getTitle(), p.getSection(), p.getFairName(), p.getSector(),
                    p.getCity(), p.getProjectYear(), cover);
        }
    }

    // Proje detayı: kaydırmalı galerideki bütün fotoğraflar
    public record Detail(Long id, String title, Section section, String fairName, String sector, String city,
                         Integer year, String description, List<String> images) {
        public static Detail from(Project p) {
            return new Detail(p.getId(), p.getTitle(), p.getSection(), p.getFairName(), p.getSector(), p.getCity(),
                    p.getProjectYear(), p.getDescription(), p.getImages().stream().map(ProjectImage::getUrl).toList());
        }
    }

    // Şirket > Projeler > "Yeni proje" formu
    public record SaveRequest(
            @NotBlank @Size(max = 150) String title,
            @NotNull Section section,
            @Size(max = 150) String fairName,
            @Size(max = 60) String sector,
            @Size(max = 60) String city,
            @Min(2000) @Max(2100) Integer year,
            @Size(max = 3000) String description,
            // Galeri fotoğrafları (sırasıyla). İlk fotoğraf kapak olur.
            @Size(max = 20, message = "You can add at most 20 photos")
            // İzin verilen yollar: panelden yüklenen (/uploads/projects/...) ya da public/images klasöründeki (/images/...)
            List<@Pattern(regexp = "^(/uploads/projects/[a-f0-9\\-]{36}|/images/[A-Za-z0-9_\\-]+)\\.(jpg|jpeg|png|webp)$", message = "Invalid photo path") String> images) {}
}
