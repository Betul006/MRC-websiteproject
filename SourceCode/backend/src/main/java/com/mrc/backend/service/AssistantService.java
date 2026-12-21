package com.mrc.backend.service;

import com.mrc.backend.dto.AiDtos;
import com.mrc.backend.entity.Product;
import com.mrc.backend.entity.Project;
import com.mrc.backend.entity.ServiceType;
import com.mrc.backend.entity.enums.Section;
import com.mrc.backend.repository.ProductRepository;
import com.mrc.backend.repository.ProjectRepository;
import com.mrc.backend.repository.ServiceTypeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/*
 * AI ASİSTAN
 * Müşteri ihtiyacını yazar (örn. "4 kişilik masa ve küçük bir fuar standı arıyorum"),
 * asistan mağazadaki gerçek mobilya ürünlerinden öneri yapar, fuar standı için teklif formuna yönlendirir.
 * Bir projenin ya da fuarın adını yazarsa o projenin sayfasını gösterir.
 *
 * Nasıl çalışır?
 * 1) Veritabanından aktif ürünler, projeler ve fiyat aralıkları okunur, yapay zekaya talimatla birlikte verilir.
 * 2) Yapay zeka cevabın sonuna etiket ekler: [[product:3]], [[project:5]], [[fairquote]], [[projects]], [[appointment]], [[shop]]
 * 3) Biz bu etiketleri cevaptan çıkarıp ekranda butona çeviriyoruz (örn. "View Linea Table").
 *    NOT: Ürün etiketi sadece veritabanında GERÇEKTEN olan bir ürünü gösterirse butona dönüşür.
 * 4) Groq çalışmazsa anahtar kelimeye göre basit bir yedek cevap verilir.
 */
@Service
public class AssistantService {

    private static final Pattern TAG = Pattern.compile("\\[\\[(product:(\\d+)|project:(\\d+)|appointment|offer|shop|fairquote|projects)]]");
    private static final int MAX_HISTORY = 8; // yapay zekaya en fazla son 8 mesaj gider
    // Proje adında geçse de tek başına bir projeyi göstermeyen genel kelimeler
    private static final Set<String> COMMON_WORDS = Set.of("fair", "stand", "stands", "store", "home", "expo", "istanbul",
            "furniture", "design", "the", "and");

    private final ProductRepository productRepository;
    private final ProjectRepository projectRepository;
    private final ServiceTypeRepository serviceTypeRepository;
    private final GroqClient groq;

    public AssistantService(ProductRepository productRepository, ProjectRepository projectRepository,
                            ServiceTypeRepository serviceTypeRepository, GroqClient groq) {
        this.productRepository = productRepository;
        this.projectRepository = projectRepository;
        this.serviceTypeRepository = serviceTypeRepository;
        this.groq = groq;
    }

    @Transactional(readOnly = true)
    public AiDtos.AssistantReply reply(AiDtos.AssistantRequest req) {
        // Mağazada sadece mobilya satılıyor, fuar standı teklifle yapılıyor. O yüzden asistana sadece mobilya ürünlerini veriyoruz.
        List<Product> products = productRepository.findByActiveTrueOrderByCreatedAtDesc().stream()
                .filter(p -> p.getSection() == Section.MOBILYA)
                .toList();
        List<Project> projects = projectRepository.findAllByOrderByProjectYearDescCreatedAtDesc();
        List<ServiceType> services = serviceTypeRepository.findAll();

        String answer = groq.chat(systemPrompt(products, projects, services), history(req));
        if (answer == null || answer.isBlank()) {
            return fallback(lastUserText(req), products, projects);
        }
        return toReply(answer, products, projects);
    }

    // Yapay zekaya verilen talimat + ürün listesi + proje listesi + hizmet listesi
    private String systemPrompt(List<Product> products, List<Project> projects, List<ServiceType> services) {
        StringBuilder sb = new StringBuilder();
        sb.append("""
                You are "MRC Assistant", the helper of MRC Fair & Furniture in Istanbul.
                The company designs, produces and installs fair stands and custom furniture.
                Rules:
                - Answer in English in at most 3 short sentences.
                - Only recommend products and services from the lists below. Never invent products or prices.
                - Fair stands are not sold as ready products. Every stand is designed for the customer, who describes the idea and makes a price offer.
                - If the customer names a project, brand, fair or sector from the projects list, add [[project:ID]] for that project.
                - At the end, add at most 2 tags: [[product:ID]] for a furniture product, [[fairquote]] if the customer wants a fair stand,
                  [[projects]] to see past fair stands, [[appointment]] if a meeting or measurement would help (also for custom furniture),
                  [[shop]] to browse furniture.
                - If the question is not about the company's products or services, politely say you can only help with those.
                Furniture products (ID | name | category | price | stock):
                """);
        for (Product p : products) {
            sb.append(p.getId()).append(" | ").append(p.getName()).append(" | ")
                    .append(p.getSubCategory() == null ? "-" : p.getSubCategory()).append(" | $")
                    .append(p.getBasePrice().stripTrailingZeros().toPlainString()).append(" | ")
                    .append(p.getStock() > 0 ? "in stock" : "out of stock").append('\n');
        }
        sb.append("Past projects (ID | title | fair | sector | city | year):\n");
        for (Project p : projects) {
            sb.append(p.getId()).append(" | ").append(p.getTitle()).append(" | ")
                    .append(p.getFairName() == null ? "-" : p.getFairName()).append(" | ")
                    .append(p.getSector() == null ? "-" : p.getSector()).append(" | ")
                    .append(p.getCity() == null ? "-" : p.getCity()).append(" | ")
                    .append(p.getProjectYear() == null ? "-" : p.getProjectYear()).append('\n');
        }
        sb.append("Fair stand services with example price ranges (customers make an offer):\n");
        for (ServiceType s : services) {
            sb.append(s.getName()).append(": $").append(plain(s.getMinPrice())).append(" - $").append(plain(s.getMaxPrice())).append('\n');
        }
        return sb.toString();
    }

    // Sohbet geçmişini Groq'un beklediği biçime çevir (son 8 mesaj)
    private List<Map<String, String>> history(AiDtos.AssistantRequest req) {
        List<AiDtos.ChatMessage> msgs = req.messages();
        List<AiDtos.ChatMessage> last = msgs.subList(Math.max(0, msgs.size() - MAX_HISTORY), msgs.size());
        List<Map<String, String>> result = new ArrayList<>();
        for (AiDtos.ChatMessage m : last) {
            result.add(Map.of("role", m.role(), "content", m.text().trim()));
        }
        return result;
    }

    // Yapay zeka cevabındaki etiketleri butonlara çevir ve metinden sil
    private AiDtos.AssistantReply toReply(String answer, List<Product> products, List<Project> projects) {
        Map<Long, Product> byId = new HashMap<>();
        products.forEach(p -> byId.put(p.getId(), p));
        Map<Long, Project> projectById = new HashMap<>();
        projects.forEach(p -> projectById.put(p.getId(), p));

        List<AiDtos.Link> links = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        Matcher m = TAG.matcher(answer);
        while (m.find() && links.size() < 3) {
            AiDtos.Link link = null;
            if (m.group(2) != null) {
                Product p = byId.get(Long.parseLong(m.group(2)));
                if (p != null) link = productLink(p); // olmayan ürün numarası yok sayılır
            } else if (m.group(3) != null) {
                Project p = projectById.get(Long.parseLong(m.group(3)));
                if (p != null) link = projectLink(p); // olmayan proje numarası yok sayılır
            } else {
                link = staticLink(m.group(1));
            }
            if (link != null && seen.add(link.to())) links.add(link);
        }
        String text = TAG.matcher(answer).replaceAll("").replaceAll("\\s+\\n", "\n").trim();
        return new AiDtos.AssistantReply(text, links);
    }

    // Groq yoksa: mesajdaki kelimelere göre basit öneri
    private AiDtos.AssistantReply fallback(String text, List<Product> products, List<Project> projects) {
        String t = normalize(text);

        // Bir projenin ya da fuarın adı yazıldıysa: o projenin sayfası (örn. "pinarsan", "a-tech", "zuchex")
        List<Project> projectMatches = new ArrayList<>();
        for (Project p : projects) {
            String words = normalize(p.getTitle() + " " + (p.getFairName() == null ? "" : p.getFairName()));
            boolean match = Arrays.stream(words.split("[^a-z0-9]+"))
                    .anyMatch(w -> w.length() > 3 && !COMMON_WORDS.contains(w) && t.contains(w));
            if (match) projectMatches.add(p);
        }
        if (!projectMatches.isEmpty()) {
            List<AiDtos.Link> projectLinks = new ArrayList<>();
            StringBuilder reply = new StringBuilder("Here is our work: ");
            for (int i = 0; i < Math.min(2, projectMatches.size()); i++) {
                Project p = projectMatches.get(i);
                if (i > 0) reply.append(" and ");
                reply.append(p.getTitle());
                if (p.getFairName() != null) reply.append(" (").append(p.getFairName()).append(")");
                projectLinks.add(projectLink(p));
            }
            reply.append(". If you want a similar stand, you can request a quote.");
            projectLinks.add(staticLink("fairquote"));
            return new AiDtos.AssistantReply(reply.toString(), projectLinks);
        }

        boolean wantsFair = containsAny(t, "fair", "stand", "booth", "exhibition", "fuar");
        boolean wantsFurniture = containsAny(t, "table", "chair", "armchair", "console", "furniture", "sofa", "home",
                "wardrobe", "cabinet", "bed", "bookcase", "mobilya", "masa", "dolap", "yatak");

        // Fuar standı soruluyorsa: hazır ürün yok, teklif formuna ve eski projelere yönlendir
        if (wantsFair && !wantsFurniture) {
            List<AiDtos.Link> fairLinks = List.of(staticLink("fairquote"), staticLink("projects"), staticLink("appointment"));
            return new AiDtos.AssistantReply(
                    "Every fair stand is designed for your brand, so there is no fixed price. Describe your stand idea and make an offer, or look at our past stands first.",
                    fairLinks);
        }

        List<Product> matches = new ArrayList<>();
        for (Product p : products) {
            String words = (p.getName() + " " + (p.getSubCategory() == null ? "" : p.getSubCategory())).toLowerCase(Locale.ENGLISH);
            boolean nameMatch = Arrays.stream(words.split("\\s+")).anyMatch(w -> w.length() > 3 && t.contains(w));
            if ((nameMatch || wantsFurniture) && p.getStock() > 0) matches.add(p);
        }

        List<AiDtos.Link> links = new ArrayList<>();
        if (wantsFair) links.add(staticLink("fairquote")); // hem fuar hem mobilya sorulduysa
        if (matches.isEmpty()) {
            if (!wantsFair) links.add(staticLink("fairquote"));
            links.add(staticLink("shop"));
            return new AiDtos.AssistantReply(
                    "I can help with fair stands and custom furniture. Tell me what you need, the size of your space or your budget.", links);
        }
        StringBuilder reply = new StringBuilder("Here are options that may fit: ");
        for (int i = 0; i < Math.min(2, matches.size()) && links.size() < 3; i++) {
            Product p = matches.get(i);
            if (i > 0) reply.append(" and ");
            reply.append(p.getName()).append(" ($").append(plain(p.getBasePrice())).append(")");
            links.add(productLink(p));
        }
        reply.append(". You can also book a meeting to plan the details with our team.");
        if (links.size() < 3) links.add(staticLink("appointment"));
        return new AiDtos.AssistantReply(reply.toString(), links);
    }

    private AiDtos.Link productLink(Product p) {
        return new AiDtos.Link("View " + p.getName(), "/product/" + p.getId());
    }

    private AiDtos.Link projectLink(Project p) {
        return new AiDtos.Link("See " + p.getTitle(), "/projects/" + p.getId());
    }

    // Küçük harfe çevirir ve Türkçe harfleri sadeleştirir: "Pınarsan" -> "pinarsan"
    private String normalize(String text) {
        return text.toLowerCase(Locale.forLanguageTag("tr"))
                .replace('ı', 'i').replace('ş', 's').replace('ğ', 'g')
                .replace('ü', 'u').replace('ö', 'o').replace('ç', 'c');
    }

    private AiDtos.Link staticLink(String tag) {
        return switch (tag) {
            case "appointment" -> new AiDtos.Link("Book an appointment", "/appointment");
            case "offer" -> new AiDtos.Link("Make an offer", "/offer");
            case "shop" -> new AiDtos.Link("Go to shop", "/shop");
            case "fairquote" -> new AiDtos.Link("Get a fair stand quote", "/shop?tab=fair");
            case "projects" -> new AiDtos.Link("See our fair stands", "/projects");
            default -> null;
        };
    }

    private String lastUserText(AiDtos.AssistantRequest req) {
        for (int i = req.messages().size() - 1; i >= 0; i--) {
            if ("user".equals(req.messages().get(i).role())) return req.messages().get(i).text();
        }
        return "";
    }

    private boolean containsAny(String text, String... words) {
        return Arrays.stream(words).anyMatch(text::contains);
    }

    private String plain(BigDecimal value) {
        return value == null ? "-" : value.stripTrailingZeros().toPlainString();
    }
}