package com.mrc.backend.repository;

import com.mrc.backend.entity.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findAllByOrderByStartDateAsc();
    // [from, to] aralığıyla çakışan işler: iş bitişi >= from VE iş başlangıcı <= to
    List<Job> findByEndDateGreaterThanEqualAndStartDateLessThanEqual(LocalDate from, LocalDate to);
}
