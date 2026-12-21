package com.mrc.backend.service;

import com.mrc.backend.dto.StatsDto;
import com.mrc.backend.entity.enums.AppointmentStatus;
import com.mrc.backend.entity.enums.OfferStatus;
import com.mrc.backend.repository.AppointmentRepository;
import com.mrc.backend.repository.OfferRepository;
import com.mrc.backend.repository.OrderRepository;
import com.mrc.backend.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

// Şirket panelinin üstündeki 4 kart: yeni siparişler, bekleyen randevular, bekleyen teklifler, düşük stok
@Service
public class StatsService {

    private static final int LOW_STOCK_LIMIT = 3; // stoğu 3 ve altı olan ürünler "düşük stok" sayılır

    private final OrderRepository orderRepository;
    private final AppointmentRepository appointmentRepository;
    private final OfferRepository offerRepository;
    private final ProductRepository productRepository;

    public StatsService(OrderRepository orderRepository, AppointmentRepository appointmentRepository,
                        OfferRepository offerRepository, ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.appointmentRepository = appointmentRepository;
        this.offerRepository = offerRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public StatsDto stats() {
        return new StatsDto(
                orderRepository.countByCreatedAtAfter(LocalDateTime.now().minusDays(7)), // bu hafta
                appointmentRepository.countByStatus(AppointmentStatus.PENDING),
                offerRepository.countByStatus(OfferStatus.PENDING),
                productRepository.countByActiveTrueAndStockLessThanEqual(LOW_STOCK_LIMIT));
    }
}
