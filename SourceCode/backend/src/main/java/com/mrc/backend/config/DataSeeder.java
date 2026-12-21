package com.mrc.backend.config;

import com.mrc.backend.entity.*;
import com.mrc.backend.entity.enums.JobStatus;
import com.mrc.backend.entity.enums.Role;
import com.mrc.backend.entity.enums.Section;
import com.mrc.backend.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

/*
 * BAŞLANGIÇ VERİLERİ: Uygulama ilk kez çalıştığında veritabanı boşsa örnek verileri ekler
 * (şirket hesabı, demo müşteri, Figma tasarımındaki ürünler ve projeler, fiyat aralıkları).
 * Veritabanında zaten kullanıcı varsa hiçbir şey yapmaz, yani verilerin iki kez eklenmez.
 * Şirket ileride bu verileri admin panelinden düzenleyebilir.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final ProjectRepository projectRepository;
    private final ServiceTypeRepository serviceTypeRepository;
    private final JobRepository jobRepository;
    private final String companyEmail;

    public DataSeeder(UserRepository userRepository, ProductRepository productRepository,
                      ProjectRepository projectRepository, ServiceTypeRepository serviceTypeRepository,
                      JobRepository jobRepository, @Value("${app.company-email}") String companyEmail) {
        this.companyEmail = companyEmail.trim().toLowerCase();
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.projectRepository = projectRepository;
        this.serviceTypeRepository = serviceTypeRepository;
        this.jobRepository = jobRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            syncCompanyEmail(); // veriler zaten var; sadece şirket e-postası ayarla uyumlu mu kontrol et
            return;
        }

        // Şirket hesabı: e-postası application.properties'teki app.company-email.
        // Firebase'de aynı e-postayla açılan hesap ilk girişte bu kayda bağlanır (UserService).
        user("seed-company", "MRC Fair & Furniture", companyEmail, Role.COMPANY);
        // Demo müşteri (örnek veri)
        user("seed-customer", "Demo Customer", "musteri@mrc-demo.com", Role.CUSTOMER);

        // Mobilya ürünleri (fiyatlar dolar)
        Product table = product("Linea Table", Section.MOBILYA, "Dining", "450", 12,
                "Walnut tones, a simple form and customizable sizes.");
        option(table, "Color", "Natural", "0");
        option(table, "Color", "Walnut", "0");
        option(table, "Material", "Veneer", "0");
        option(table, "Material", "Solid wood", "60");
        option(table, "Size", "160 × 90 cm", "0");
        option(table, "Size", "180 × 90 cm", "45");
        productRepository.save(table);

        Product chair = product("Form Armchair", Section.MOBILYA, "Living room", "620", 6,
                "Boucle fabric on a solid wood frame.");
        option(chair, "Fabric", "Cream boucle", "0");
        option(chair, "Fabric", "Anthracite linen", "30");
        productRepository.save(chair);

        productRepository.save(product("Kavis Console", Section.MOBILYA, "Living room", "540", 3,
                "Fluted front with walnut veneer."));

        // Fuar ürünleri
        productRepository.save(product("Modular Stand", Section.FUAR, "Stand systems", "1800", 4,
                "A portable modular stand system that is quick to set up."));
        productRepository.save(product("Display Unit", Section.FUAR, "Display", "290", 8,
                "A unit for displaying and presenting products."));
        productRepository.save(product("Welcome Desk Set", Section.FUAR, "Reception", "220", 0,
                "Reception desk and brochure stand."));

        // Projeler (Figma tasarımındakiler)
        project("WorldFood Istanbul 2025", Section.FUAR, "WorldFood Istanbul", "Food", "Istanbul", 2025,
                "From design to production and installation, the whole process was carried out by the MRC team.");
        project("Automechanika Istanbul 2025", Section.FUAR, "Automechanika Istanbul", "Industry", "Istanbul", 2025, null);
        project("Plast Eurasia 2024", Section.FUAR, "Plast Eurasia", "Plastics", "Istanbul", 2024, null);

        // Fiyat aralıkları (Teklif Ver)
        serviceType("Fair stand", Section.FUAR, "1500", "3500", "2200");
        serviceType("Custom furniture", Section.MOBILYA, "500", "1500", "850");

        // Örnek onaylı iş (AI tarih önerisi bu günleri dolu sayacak)
        Job job = new Job();
        job.setTitle("Fair stand installation");
        job.setCustomerName("Sample customer");
        job.setStartDate(LocalDate.now().plusDays(3));
        job.setEndDate(LocalDate.now().plusDays(5));
        job.setStatus(JobStatus.PLANNED);
        jobRepository.save(job);
    }

    // Henüz Firebase'e bağlanmamış şirket kaydının e-postasını ayardaki e-postayla eşitler
    private void syncCompanyEmail() {
        userRepository.findFirstByRole(Role.COMPANY)
                .filter(u -> u.getFirebaseUid().startsWith("seed-"))
                .ifPresent(u -> u.setEmail(companyEmail));
    }

    // ---- kısa yardımcı metotlar ----

    private void user(String uid, String name, String email, Role role) {
        User u = new User();
        u.setFirebaseUid(uid);
        u.setFullName(name);
        u.setEmail(email);
        u.setRole(role);
        userRepository.save(u);
    }

    private Product product(String name, Section section, String sub, String price, int stock, String desc) {
        Product p = new Product();
        p.setName(name);
        p.setSection(section);
        p.setSubCategory(sub);
        p.setBasePrice(new BigDecimal(price));
        p.setStock(stock);
        p.setDescription(desc);
        return p;
    }

    private void option(Product p, String group, String value, String extra) {
        ProductOption o = new ProductOption();
        o.setProduct(p);
        o.setGroupName(group);
        o.setValue(value);
        o.setExtraPrice(new BigDecimal(extra));
        p.getOptions().add(o);
    }

    private void project(String title, Section section, String fair, String sector, String city, int year, String desc) {
        Project p = new Project();
        p.setTitle(title);
        p.setSection(section);
        p.setFairName(fair);
        p.setSector(sector);
        p.setCity(city);
        p.setProjectYear(year);
        p.setDescription(desc);
        projectRepository.save(p);
    }

    private void serviceType(String name, Section section, String min, String max, String example) {
        ServiceType s = new ServiceType();
        s.setName(name);
        s.setSection(section);
        s.setMinPrice(new BigDecimal(min));
        s.setMaxPrice(new BigDecimal(max));
        s.setExamplePrice(new BigDecimal(example));
        serviceTypeRepository.save(s);
    }
}
