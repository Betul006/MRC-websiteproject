package com.mrc.backend.repository;

import com.mrc.backend.entity.Appointment;
import com.mrc.backend.entity.enums.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByUserIdOrderByDateTimeDesc(Long userId);
    List<Appointment> findAllByOrderByDateTimeAsc();
    long countByStatus(AppointmentStatus status);
    // Aynı saate onaylı başka randevu var mı?
    boolean existsByDateTimeAndStatus(LocalDateTime dateTime, AppointmentStatus status);
    // Belirli tarih aralığındaki randevular (AI tarih önerisi dolu günleri bulmak için kullanır)
    List<Appointment> findByDateTimeBetweenAndStatus(LocalDateTime from, LocalDateTime to, AppointmentStatus status);
}
