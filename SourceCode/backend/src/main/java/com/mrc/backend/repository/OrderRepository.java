package com.mrc.backend.repository;

import com.mrc.backend.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    // İşlem geçmişi: kullanıcının siparişleri, en yeni en üstte
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Order> findAllByOrderByCreatedAtDesc();
    long countByCreatedAtAfter(LocalDateTime time);
}
