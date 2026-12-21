package com.mrc.backend.controller;

import com.mrc.backend.dto.ContactDtos;
import com.mrc.backend.dto.ServiceTypeDtos;
import com.mrc.backend.service.ContactService;
import com.mrc.backend.service.ServiceTypeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Herkese açık küçük uç noktalar: fiyat aralıkları ve iletişim formu
@RestController
@RequestMapping("/api")
public class PublicController {

    private final ServiceTypeService serviceTypeService;
    private final ContactService contactService;

    public PublicController(ServiceTypeService serviceTypeService, ContactService contactService) {
        this.serviceTypeService = serviceTypeService;
        this.contactService = contactService;
    }

    // GET /api/service-types -> Teklif Ver sayfasındaki hizmet türleri ve fiyat aralıkları
    @GetMapping("/service-types")
    public List<ServiceTypeDtos.Item> serviceTypes() {
        return serviceTypeService.list();
    }

    // POST /api/contact -> İletişim > Bize yazın
    @PostMapping("/contact")
    @ResponseStatus(HttpStatus.CREATED)
    public ContactDtos.Item contact(@Valid @RequestBody ContactDtos.SendRequest req) {
        return contactService.send(req);
    }
}
