package com.mrc.backend.controller;

import com.mrc.backend.dto.*;
import com.mrc.backend.security.CurrentUserProvider;
import com.mrc.backend.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/*
 * Giriş yapmış MÜŞTERİNİN işlemleri: sipariş, randevu, teklif ve Hesabım sekmeleri.
 * NOT: Hiçbir metot "userId" parametresi almaz. Kullanıcı her zaman CurrentUserProvider'dan
 * (Paket 3'te Firebase token'ından) gelir. Bu yüzden kimse başkasının siparişini/teklifini göremez.
 */
@RestController
@RequestMapping("/api")
public class AccountController {

    private final CurrentUserProvider currentUser;
    private final UserService userService;
    private final OrderService orderService;
    private final QuestionService questionService;
    private final AppointmentService appointmentService;
    private final OfferService offerService;

    public AccountController(CurrentUserProvider currentUser, UserService userService, OrderService orderService, QuestionService questionService,
                             AppointmentService appointmentService, OfferService offerService) {
        this.currentUser = currentUser;
        this.userService = userService;
        this.orderService = orderService;
        this.questionService = questionService;
        this.appointmentService = appointmentService;
        this.offerService = offerService;
    }

    // GET /api/me -> giriş yapan kullanıcının bilgisi ve rolü
    @GetMapping("/me")
    public UserDtos.Me me() {
        return UserDtos.Me.from(currentUser.getCurrentUser());
    }

    // PUT /api/me -> kayıt olduktan sonra ad soyadı kaydet
    @PutMapping("/me")
    public UserDtos.Me updateMe(@Valid @RequestBody UserDtos.UpdateNameRequest req) {
        return UserDtos.Me.from(userService.updateName(currentUser.getCurrentUser().getId(), req.fullName()));
    }

    // ---- Sipariş (sepet + demo ödeme) ----
    @PostMapping("/orders")
    @ResponseStatus(HttpStatus.CREATED)
    public OrderDtos.OrderDto createOrder(@Valid @RequestBody OrderDtos.CreateRequest req) {
        return orderService.create(req);
    }

    // GET /api/orders/my -> Hesabım > Siparişlerim (İŞLEM GEÇMİŞİ)
    @GetMapping("/orders/my")
    public List<OrderDtos.OrderDto> myOrders() {
        return orderService.myOrders();
    }

    // GET /api/questions/my -> Hesabım > Sorularım
    @GetMapping("/questions/my")
    public List<QuestionDtos.Item> myQuestions() {
        return questionService.myQuestions();
    }

    // ---- Randevu ----
    @PostMapping("/appointments")
    @ResponseStatus(HttpStatus.CREATED)
    public AppointmentDtos.Item createAppointment(@Valid @RequestBody AppointmentDtos.CreateRequest req) {
        return appointmentService.create(req);
    }

    @GetMapping("/appointments/my")
    public List<AppointmentDtos.Item> myAppointments() {
        return appointmentService.myAppointments();
    }

    // ---- Teklif ----
    @PostMapping("/offers")
    @ResponseStatus(HttpStatus.CREATED)
    public OfferDtos.OfferDto createOffer(@Valid @RequestBody OfferDtos.CreateRequest req) {
        return offerService.create(req);
    }

    @GetMapping("/offers/my")
    public List<OfferDtos.OfferDto> myOffers() {
        return offerService.myOffers();
    }

    @PostMapping("/offers/{id}/messages")
    public OfferDtos.OfferDto offerMessage(@PathVariable Long id, @Valid @RequestBody OfferDtos.MessageRequest req) {
        return offerService.customerMessage(id, req);
    }

    @PostMapping("/offers/{id}/accept")
    public OfferDtos.OfferDto acceptCounter(@PathVariable Long id) {
        return offerService.customerAccept(id);
    }

    @PostMapping("/offers/{id}/reject")
    public OfferDtos.OfferDto rejectOffer(@PathVariable Long id) {
        return offerService.customerReject(id);
    }

    @PostMapping("/offers/{id}/pay")
    @ResponseStatus(HttpStatus.CREATED)
    public OrderDtos.OrderDto payOffer(@PathVariable Long id, @Valid @RequestBody PaymentRequest payment) {
        return offerService.pay(id, payment);
    }
}
