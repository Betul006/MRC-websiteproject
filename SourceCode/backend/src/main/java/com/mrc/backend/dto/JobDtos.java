package com.mrc.backend.dto;

import com.mrc.backend.entity.Job;
import com.mrc.backend.entity.enums.JobStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public final class JobDtos {
    private JobDtos() {}

    public record SaveRequest(
            @NotBlank @Size(max = 150) String title,
            @Size(max = 100) String customerName,
            @NotNull LocalDate startDate,
            @NotNull LocalDate endDate,
            @Size(max = 1000) String note,
            JobStatus status) {}

    public record Item(Long id, String title, String customerName, LocalDate startDate, LocalDate endDate,
                       String note, JobStatus status) {
        public static Item from(Job j) {
            return new Item(j.getId(), j.getTitle(), j.getCustomerName(), j.getStartDate(), j.getEndDate(),
                    j.getNote(), j.getStatus());
        }
    }
}
