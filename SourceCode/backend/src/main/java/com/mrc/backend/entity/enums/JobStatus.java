package com.mrc.backend.entity.enums;

// Şirketin onaylı işlerinin durumu (Şirket > İşlerim).
// AI tarih önerisi, bu işlerin dolu olduğu günleri hesaba katar.
public enum JobStatus {
    PLANNED,     // Planlandı
    IN_PROGRESS, // Devam ediyor
    DONE         // Tamamlandı
}
