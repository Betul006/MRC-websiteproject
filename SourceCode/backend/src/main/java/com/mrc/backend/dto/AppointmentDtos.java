package com.mrc.backend.dto;

import com.mrc.backend.entity.Appointment;
import com.mrc.backend.entity.enums.AppointmentStatus;
import com.mrc.backend.entity.enums.AppointmentType;
import com.mrc.backend.entity.enums.MeetingMode;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public final class AppointmentDtos {
    private AppointmentDtos() {}

    // Randevu talebi formu. Durum alanı YOK: yeni talep her zaman "Onay bekliyor" olarak başlar.
    public record CreateRequest(
            @NotNull AppointmentType type,
            @NotNull MeetingMode mode,
            @NotNull @Future(message = "Appointment date must be in the future") LocalDateTime dateTime,
            @Size(max = 1000) String note) {}

    public record Item(Long id, AppointmentType type, MeetingMode mode, LocalDateTime dateTime, String note,
                       AppointmentStatus status, String customerName, LocalDateTime createdAt) {
        public static Item from(Appointment a) {
            return new Item(a.getId(), a.getType(), a.getMode(), a.getDateTime(), a.getNote(),
                    a.getStatus(), a.getUser().getFullName(), a.getCreatedAt());
        }
    }
}
