package com.mrc.backend.service;

import com.mrc.backend.dto.OfferDtos;
import com.mrc.backend.dto.OrderDtos;
import com.mrc.backend.dto.PaymentRequest;
import com.mrc.backend.entity.*;
import com.mrc.backend.entity.enums.OfferStatus;
import com.mrc.backend.entity.enums.OrderStatus;
import com.mrc.backend.entity.enums.SenderType;
import com.mrc.backend.exception.BadRequestException;
import com.mrc.backend.exception.ForbiddenException;
import com.mrc.backend.exception.NotFoundException;
import com.mrc.backend.repository.OfferRepository;
import com.mrc.backend.repository.OrderRepository;
import com.mrc.backend.repository.ServiceTypeRepository;
import com.mrc.backend.security.CurrentUserProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/*
 * Teklif ve pazarlık akışı:
 * 1) Müşteri teklif verir (PENDING)
 * 2) Şirket: onaylar (ACCEPTED), karşı teklif verir (COUNTERED) ya da reddeder (REJECTED)
 * 3) Karşı teklifi müşteri kabul ederse ACCEPTED olur
 * 4) ACCEPTED teklif ödenir -> sipariş oluşur, İşlem Geçmişi'nde görünür (PAID)
 *
 * NOT: Ödenecek tutar her zaman agreedPrice'tır ve bu alanı SADECE sunucu doldurur.
 */
@Service
public class OfferService {

    private final OfferRepository offerRepository;
    private final ServiceTypeRepository serviceTypeRepository;
    private final OrderRepository orderRepository;
    private final PaymentValidator paymentValidator;
    private final CurrentUserProvider currentUser;

    public OfferService(OfferRepository offerRepository, ServiceTypeRepository serviceTypeRepository,
                        OrderRepository orderRepository, PaymentValidator paymentValidator,
                        CurrentUserProvider currentUser) {
        this.offerRepository = offerRepository;
        this.serviceTypeRepository = serviceTypeRepository;
        this.orderRepository = orderRepository;
        this.paymentValidator = paymentValidator;
        this.currentUser = currentUser;
    }

    @Transactional
    public OfferDtos.OfferDto create(OfferDtos.CreateRequest req) {
        ServiceType type = serviceTypeRepository.findById(req.serviceTypeId())
                .orElseThrow(() -> new NotFoundException("Service type not found"));
        Offer o = new Offer();
        o.setUser(currentUser.getCurrentUser());
        o.setServiceType(type);
        o.setCustomerPrice(req.price());
        o.setNote(req.note());
        o.setStatus(OfferStatus.PENDING);
        addMessage(o, SenderType.CUSTOMER, req.note() == null || req.note().isBlank() ? "New offer" : req.note(), req.price());
        return OfferDtos.OfferDto.from(offerRepository.save(o));
    }

    @Transactional(readOnly = true)
    public List<OfferDtos.OfferDto> myOffers() {
        Long userId = currentUser.getCurrentUser().getId();
        return offerRepository.findByUserIdOrderByCreatedAtDesc(userId).stream().map(OfferDtos.OfferDto::from).toList();
    }

    // Müşteri görüşmeye mesaj yazar (sadece kendi teklifine)
    @Transactional
    public OfferDtos.OfferDto customerMessage(Long id, OfferDtos.MessageRequest req) {
        Offer o = findOwn(id);
        ensureOpen(o);
        addMessage(o, SenderType.CUSTOMER, req.message(), req.price());
        if (req.price() != null) {
            o.setCustomerPrice(req.price());
            o.setStatus(OfferStatus.PENDING); // yeni tutar önerildi, şirketin yanıtı bekleniyor
        }
        return OfferDtos.OfferDto.from(o);
    }

    // Müşteri şirketin karşı teklifini kabul eder
    @Transactional
    public OfferDtos.OfferDto customerAccept(Long id) {
        Offer o = findOwn(id);
        if (o.getStatus() != OfferStatus.COUNTERED) {
            throw new BadRequestException("There is no counter offer to accept");
        }
        o.setAgreedPrice(lastCompanyPrice(o));
        o.setStatus(OfferStatus.ACCEPTED);
        addMessage(o, SenderType.CUSTOMER, "I accepted the counter offer", null);
        return OfferDtos.OfferDto.from(o);
    }

    // Müşteri teklif görüşmesini reddederek kapatır (Figma: "Reject" butonu)
    @Transactional
    public OfferDtos.OfferDto customerReject(Long id) {
        Offer o = findOwn(id);
        ensureOpen(o);
        o.setStatus(OfferStatus.REJECTED);
        addMessage(o, SenderType.CUSTOMER, "I rejected the offer", null);
        return OfferDtos.OfferDto.from(o);
    }

    // Anlaşılan teklifin ödenmesi -> sipariş oluşur ve İşlem Geçmişi'ne düşer
    @Transactional
    public OrderDtos.OrderDto pay(Long id, PaymentRequest payment) {
        Offer o = findOwn(id);
        if (o.getStatus() != OfferStatus.ACCEPTED || o.getAgreedPrice() == null) {
            throw new BadRequestException("This offer is not ready for payment");
        }
        paymentValidator.validate(payment);

        Order order = new Order();
        order.setUser(o.getUser());
        order.setStatus(OrderStatus.PREPARING);
        order.setTotalAmount(o.getAgreedPrice());
        OrderItem line = new OrderItem();
        line.setOrder(order);
        line.setProductName(o.getServiceType().getName() + " (custom work)");
        line.setSelectedOptions("Offer #" + o.getId());
        line.setQuantity(1);
        line.setUnitPrice(o.getAgreedPrice());
        line.setLineTotal(o.getAgreedPrice());
        order.getItems().add(line);

        o.setStatus(OfferStatus.PAID);
        return OrderDtos.OrderDto.from(orderRepository.save(order));
    }

    // ---- Şirket > Teklifler ----
    @Transactional(readOnly = true)
    public List<OfferDtos.OfferDto> all() {
        return offerRepository.findAllByOrderByCreatedAtDesc().stream().map(OfferDtos.OfferDto::from).toList();
    }

    @Transactional
    public OfferDtos.OfferDto companyAccept(Long id) {
        Offer o = find(id);
        if (o.getStatus() != OfferStatus.PENDING) {
            throw new BadRequestException("Only pending offers can be approved");
        }
        o.setAgreedPrice(o.getCustomerPrice());
        o.setStatus(OfferStatus.ACCEPTED);
        addMessage(o, SenderType.COMPANY, "We approved your offer", null);
        return OfferDtos.OfferDto.from(o);
    }

    @Transactional
    public OfferDtos.OfferDto companyCounter(Long id, OfferDtos.MessageRequest req) {
        Offer o = find(id);
        ensureOpen(o);
        if (req.price() == null) {
            throw new BadRequestException("Enter an amount for the counter offer");
        }
        addMessage(o, SenderType.COMPANY, req.message(), req.price());
        o.setStatus(OfferStatus.COUNTERED);
        return OfferDtos.OfferDto.from(o);
    }

    // "Mesaja yönlendir": fiyat vermeden sadece mesaj yazar
    @Transactional
    public OfferDtos.OfferDto companyMessage(Long id, OfferDtos.MessageRequest req) {
        Offer o = find(id);
        ensureOpen(o);
        addMessage(o, SenderType.COMPANY, req.message(), null);
        return OfferDtos.OfferDto.from(o);
    }

    @Transactional
    public OfferDtos.OfferDto companyReject(Long id) {
        Offer o = find(id);
        ensureOpen(o);
        o.setStatus(OfferStatus.REJECTED);
        addMessage(o, SenderType.COMPANY, "Offer rejected", null);
        return OfferDtos.OfferDto.from(o);
    }

    // ---- yardımcı metotlar ----

    private Offer find(Long id) {
        return offerRepository.findById(id).orElseThrow(() -> new NotFoundException("Offer not found"));
    }

    // NOT: Müşteri başka birinin teklifinin ID'sini yazsa bile 403 alır (ID değiştirme saldırısına karşı)
    private Offer findOwn(Long id) {
        Offer o = find(id);
        if (!o.getUser().getId().equals(currentUser.getCurrentUser().getId())) {
            throw new ForbiddenException("This offer does not belong to you");
        }
        return o;
    }

    private void ensureOpen(Offer o) {
        if (o.getStatus() == OfferStatus.ACCEPTED || o.getStatus() == OfferStatus.REJECTED || o.getStatus() == OfferStatus.PAID) {
            throw new BadRequestException("This offer is closed");
        }
    }

    private BigDecimal lastCompanyPrice(Offer o) {
        List<OfferMessage> msgs = o.getMessages();
        for (int i = msgs.size() - 1; i >= 0; i--) {
            OfferMessage m = msgs.get(i);
            if (m.getSender() == SenderType.COMPANY && m.getPrice() != null) {
                return m.getPrice();
            }
        }
        throw new BadRequestException("Counter offer amount not found");
    }

    private void addMessage(Offer o, SenderType sender, String text, BigDecimal price) {
        OfferMessage m = new OfferMessage();
        m.setOffer(o);
        m.setSender(sender);
        m.setMessage(text.trim());
        m.setPrice(price);
        o.getMessages().add(m);
    }
}
