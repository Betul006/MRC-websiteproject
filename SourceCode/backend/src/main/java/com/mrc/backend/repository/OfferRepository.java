package com.mrc.backend.repository;

import com.mrc.backend.entity.Offer;
import com.mrc.backend.entity.enums.OfferStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OfferRepository extends JpaRepository<Offer, Long> {
    List<Offer> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Offer> findAllByOrderByCreatedAtDesc();
    long countByStatus(OfferStatus status);
}
