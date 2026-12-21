package com.mrc.backend.dto;

// Şirket panelinin üstündeki 4 özet kartı
public record StatsDto(long newOrders, long pendingAppointments, long pendingOffers, long lowStock) {}
