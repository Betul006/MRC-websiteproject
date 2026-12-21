package com.mrc.backend.service;

import com.mrc.backend.dto.ServiceTypeDtos;
import com.mrc.backend.entity.ServiceType;
import com.mrc.backend.exception.BadRequestException;
import com.mrc.backend.exception.NotFoundException;
import com.mrc.backend.repository.ServiceTypeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

// Fiyat aralıkları (Teklif Ver sayfasında müşteriye gösterilir, Şirket > Fiyat Aralıkları'ndan düzenlenir)
@Service
public class ServiceTypeService {

    private final ServiceTypeRepository repository;

    public ServiceTypeService(ServiceTypeRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<ServiceTypeDtos.Item> list() {
        return repository.findAll().stream().map(ServiceTypeDtos.Item::from).toList();
    }

    @Transactional
    public ServiceTypeDtos.Item save(Long id, ServiceTypeDtos.SaveRequest req) {
        if (req.minPrice().compareTo(req.maxPrice()) > 0) {
            throw new BadRequestException("Minimum price cannot be greater than maximum price");
        }
        ServiceType s = (id == null) ? new ServiceType()
                : repository.findById(id).orElseThrow(() -> new NotFoundException("Service type not found"));
        s.setName(req.name().trim());
        s.setSection(req.section());
        s.setMinPrice(req.minPrice());
        s.setMaxPrice(req.maxPrice());
        s.setExamplePrice(req.examplePrice());
        s.setDescription(req.description());
        return ServiceTypeDtos.Item.from(repository.save(s));
    }
}
