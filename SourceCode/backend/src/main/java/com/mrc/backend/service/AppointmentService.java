package com.mrc.backend.service;

import com.mrc.backend.dto.AppointmentDtos;
import com.mrc.backend.entity.Appointment;
import com.mrc.backend.entity.enums.AppointmentStatus;
import com.mrc.backend.exception.BadRequestException;
import com.mrc.backend.exception.NotFoundException;
import com.mrc.backend.repository.AppointmentRepository;
import com.mrc.backend.security.CurrentUserProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.util.List;

/*
 * Randevu akışı: müşteri talep oluşturur (PENDING) -> şirket onaylar (APPROVED) ya da reddeder (REJECTED).
 */
@Service
public class AppointmentService {

    private final AppointmentRepository repository;
    private final CurrentUserProvider currentUser;
    private final AppointmentSuggestionService availability;

    public AppointmentService(AppointmentRepository repository, CurrentUserProvider currentUser,
                              AppointmentSuggestionService availability) {
        this.repository = repository;
        this.currentUser = currentUser;
        this.availability = availability;
    }

    @Transactional
    public AppointmentDtos.Item create(AppointmentDtos.CreateRequest req) {
        LocalDateTime dt = req.dateTime().withSecond(0).withNano(0);
        // İş kuralları: Pazar günü ve çalışma saatleri (09:00-18:00) dışı randevu alınamaz
        if (dt.getDayOfWeek() == DayOfWeek.SUNDAY) {
            throw new BadRequestException("Appointments are not available on Sundays");
        }
        if (dt.getHour() < 9 || dt.getHour() >= 18) {
            throw new BadRequestException("Appointment hours are between 09:00 and 18:00");
        }
        // Saat boş mu? (sabit saatlerden biri mi, o gün şirketin işi var mı, başka randevu var mı)
        // NOT: Frontend'de sadece boş saatler gösteriliyor ama kural burada da kontrol ediliyor,
        // çünkü biri isteği elle de gönderebilir.
        if (!availability.isAvailable(dt)) {
            throw new BadRequestException("This time is not available, please choose another time");
        }
        Appointment a = new Appointment();
        a.setUser(currentUser.getCurrentUser());
        a.setType(req.type());
        a.setMode(req.mode());
        a.setDateTime(dt);
        a.setNote(req.note());
        a.setStatus(AppointmentStatus.PENDING); // durum her zaman sunucuda belirlenir
        return AppointmentDtos.Item.from(repository.save(a));
    }

    @Transactional(readOnly = true)
    public List<AppointmentDtos.Item> myAppointments() {
        Long userId = currentUser.getCurrentUser().getId();
        return repository.findByUserIdOrderByDateTimeDesc(userId).stream().map(AppointmentDtos.Item::from).toList();
    }

    // ---- Şirket > Randevular ----
    @Transactional(readOnly = true)
    public List<AppointmentDtos.Item> all() {
        return repository.findAllByOrderByDateTimeAsc().stream().map(AppointmentDtos.Item::from).toList();
    }

    @Transactional
    public AppointmentDtos.Item decide(Long id, boolean approve) {
        Appointment a = repository.findById(id).orElseThrow(() -> new NotFoundException("Appointment not found"));
        if (a.getStatus() != AppointmentStatus.PENDING) {
            throw new BadRequestException("This appointment has already been answered");
        }
        if (approve && repository.existsByDateTimeAndStatus(a.getDateTime(), AppointmentStatus.APPROVED)) {
            throw new BadRequestException("There is already an approved appointment at this time");
        }
        a.setStatus(approve ? AppointmentStatus.APPROVED : AppointmentStatus.REJECTED);
        return AppointmentDtos.Item.from(a);
    }
}
