package com.mrc.backend.service;

import com.mrc.backend.dto.AiDtos;
import com.mrc.backend.entity.enums.AppointmentStatus;
import com.mrc.backend.entity.enums.AppointmentType;
import com.mrc.backend.entity.enums.JobStatus;
import com.mrc.backend.entity.enums.MeetingMode;
import com.mrc.backend.exception.BadRequestException;
import com.mrc.backend.repository.AppointmentRepository;
import com.mrc.backend.repository.JobRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/*
 * RANDEVU: UYGUN SAATLER + AI TARİH ÖNERİSİ
 *
 * 1) Uygun saat kuralları (freeTimes):
 *    - Randevu saatleri sabit: 10:00, 11:30, 14:00, 16:00 (Figma'daki "Available times")
 *    - Geçmiş tarih ve Pazar günü olmaz
 *    - Şirketin "My Jobs" sekmesinde işi olan günler dolu sayılır (biten işler hariç)
 *    - Onaylanmış ya da onay bekleyen başka randevunun olduğu saat dolu sayılır
 *
 * 2) AI önerisi (suggest):
 *    - Önce yukarıdaki kurallarla önümüzdeki 3 haftanın BOŞ saatleri bulunur.
 *    - Bu liste ve müşterinin ihtiyacı Groq'a gönderilir, yapay zeka listeden 3 tanesini seçer.
 *    - NOT (güvenlik): Yapay zeka sadece listedeki NUMARALARDAN seçebilir. Uydurduğu bir tarih
 *      kabul edilmez. Yani dolu bir güne randevu önermesi imkânsız.
 *    - Groq çalışmazsa kural tabanlı öneri yapılır: en erken 3 farklı gündeki ilk boş saat.
 */
@Service
public class AppointmentSuggestionService {

    public static final List<LocalTime> TIMES = List.of(
            LocalTime.of(10, 0), LocalTime.of(11, 30), LocalTime.of(14, 0), LocalTime.of(16, 0));
    private static final int DAYS_AHEAD = 21;   // önümüzdeki 3 hafta
    private static final int MAX_DAYS_AHEAD = 90; // en fazla 3 ay sonrasına randevu alınabilir

    private static final DateTimeFormatter LABEL = DateTimeFormatter.ofPattern("EEE, MMM d yyyy HH:mm", Locale.ENGLISH);
    private static final Pattern AI_LINE = Pattern.compile("^\\s*(\\d+)\\s*\\|\\s*(.+)$");

    private final AppointmentRepository appointmentRepository;
    private final JobRepository jobRepository;
    private final GroqClient groq;

    public AppointmentSuggestionService(AppointmentRepository appointmentRepository, JobRepository jobRepository, GroqClient groq) {
        this.appointmentRepository = appointmentRepository;
        this.jobRepository = jobRepository;
        this.groq = groq;
    }

    // Bir gündeki boş saatler (randevu sayfasında takvimde gün seçilince çağrılır)
    @Transactional(readOnly = true)
    public List<LocalTime> freeTimes(LocalDate date) {
        LocalDate today = LocalDate.now();
        if (date.isBefore(today) || date.isAfter(today.plusDays(MAX_DAYS_AHEAD)) || date.getDayOfWeek() == DayOfWeek.SUNDAY) {
            return List.of();
        }
        // O gün şirketin bitmemiş bir işi var mı?
        boolean busyWithJob = jobRepository.findByEndDateGreaterThanEqualAndStartDateLessThanEqual(date, date)
                .stream().anyMatch(j -> j.getStatus() != JobStatus.DONE);
        if (busyWithJob) {
            return List.of();
        }
        // O günün dolu saatleri (onaylı + onay bekleyen randevular)
        LocalDateTime from = date.atStartOfDay();
        LocalDateTime to = date.atTime(23, 59);
        Set<LocalDateTime> taken = new HashSet<>();
        for (AppointmentStatus st : List.of(AppointmentStatus.APPROVED, AppointmentStatus.PENDING)) {
            appointmentRepository.findByDateTimeBetweenAndStatus(from, to, st).forEach(a -> taken.add(a.getDateTime()));
        }
        LocalDateTime earliest = LocalDateTime.now().plusHours(1); // bugünse en az 1 saat sonrası
        List<LocalTime> result = new ArrayList<>();
        for (LocalTime t : TIMES) {
            LocalDateTime dt = date.atTime(t);
            if (dt.isAfter(earliest) && !taken.contains(dt)) {
                result.add(t);
            }
        }
        return result;
    }

    // Randevu oluşturulurken son kontrol (AppointmentService kullanır)
    @Transactional(readOnly = true)
    public boolean isAvailable(LocalDateTime dateTime) {
        return freeTimes(dateTime.toLocalDate()).contains(dateTime.toLocalTime());
    }

    @Transactional(readOnly = true)
    public List<AiDtos.Suggestion> suggest(AiDtos.SuggestRequest req) {
        // 1) Önümüzdeki 3 haftanın boş saatleri
        List<LocalDateTime> candidates = new ArrayList<>();
        LocalDate today = LocalDate.now();
        for (int i = 0; i <= DAYS_AHEAD; i++) {
            LocalDate day = today.plusDays(i);
            for (LocalTime t : freeTimes(day)) {
                candidates.add(day.atTime(t));
            }
        }
        if (candidates.isEmpty()) {
            throw new BadRequestException("There are no free times in the next 3 weeks, please contact us");
        }

        // 2) Önce yapay zekaya sor, olmazsa kural tabanlı öneri
        List<AiDtos.Suggestion> ai = askAi(req, candidates);
        return (ai != null) ? ai : ruleBased(candidates, List.of());
    }

    private List<AiDtos.Suggestion> askAi(AiDtos.SuggestRequest req, List<LocalDateTime> candidates) {
        if (!groq.isEnabled()) {
            return null;
        }
        String system = """
                You help customers of MRC Fair & Furniture (fair stands and custom furniture, Istanbul) choose an appointment time.
                Choose exactly 3 times from the numbered list. Prefer 3 different days and consider the customer's need.
                Reply ONLY with 3 lines in this format: number|reason
                The reason must be in English, at most 12 words, and must not contain the date.
                """;
        StringBuilder user = new StringBuilder();
        user.append("Appointment type: ").append(typeLabel(req.type())).append('\n');
        user.append("Meeting: ").append(req.mode() == MeetingMode.ONLINE ? "Online" : "In person").append('\n');
        user.append("Customer need: ").append(req.need() == null || req.need().isBlank() ? "-" : req.need().trim()).append('\n');
        user.append("Free times:\n");
        for (int i = 0; i < candidates.size(); i++) {
            user.append(i + 1).append(". ").append(candidates.get(i).format(LABEL)).append('\n');
        }

        String answer = groq.chat(system, List.of(Map.of("role", "user", "content", user.toString())));
        if (answer == null) {
            return null;
        }

        // Cevabı satır satır oku: "3|Morning slot gives time for measurements"
        List<AiDtos.Suggestion> picked = new ArrayList<>();
        Set<Integer> used = new HashSet<>();
        for (String line : answer.split("\\R")) {
            Matcher m = AI_LINE.matcher(line);
            if (!m.matches()) continue;
            int index = Integer.parseInt(m.group(1)) - 1;
            // Listede olmayan numara ya da aynı numara tekrar gelirse yok say
            if (index < 0 || index >= candidates.size() || !used.add(index)) continue;
            String reason = m.group(2).trim();
            if (reason.length() > 120) reason = reason.substring(0, 120);
            picked.add(new AiDtos.Suggestion(candidates.get(index), reason));
            if (picked.size() == 3) break;
        }
        if (picked.isEmpty()) {
            return null;
        }
        // Yapay zeka 3'ten az geçerli öneri verdiyse eksikleri kurallarla tamamla
        if (picked.size() < 3) {
            List<LocalDateTime> usedTimes = picked.stream().map(AiDtos.Suggestion::dateTime).toList();
            for (AiDtos.Suggestion s : ruleBased(candidates, usedTimes)) {
                if (picked.size() == 3) break;
                picked.add(s);
            }
        }
        picked.sort(Comparator.comparing(AiDtos.Suggestion::dateTime));
        return picked;
    }

    // Kural tabanlı yedek: en erken 3 farklı gündeki ilk boş saat
    private List<AiDtos.Suggestion> ruleBased(List<LocalDateTime> candidates, List<LocalDateTime> exclude) {
        String[] reasons = {
                "The earliest free time in our schedule.",
                "Next free day, leaves time to share your ideas.",
                "A later option if you need more time to plan."
        };
        List<AiDtos.Suggestion> result = new ArrayList<>();
        Set<LocalDate> days = new HashSet<>();
        for (LocalDateTime c : candidates) {
            if (exclude.contains(c) || !days.add(c.toLocalDate())) continue;
            result.add(new AiDtos.Suggestion(c, reasons[result.size()]));
            if (result.size() == 3) break;
        }
        return result;
    }

    private String typeLabel(AppointmentType type) {
        return switch (type) {
            case HOME_MEASUREMENT -> "Home measurement";
            case DESIGN_MEETING -> "Design meeting";
            case FAIR_STAND_MEETING -> "Fair stand meeting";
        };
    }
}
