package com.mrc.backend.repository;

import com.mrc.backend.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    // Ürün silinirken: bu ürün daha önce sipariş edilmiş mi?
    boolean existsByProductId(Long productId);
}
