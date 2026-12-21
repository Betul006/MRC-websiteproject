package com.mrc.backend.service;

import com.mrc.backend.dto.OrderDtos;
import com.mrc.backend.entity.*;
import com.mrc.backend.entity.enums.OrderStatus;
import com.mrc.backend.exception.BadRequestException;
import com.mrc.backend.exception.NotFoundException;
import com.mrc.backend.repository.OrderRepository;
import com.mrc.backend.repository.ProductOptionRepository;
import com.mrc.backend.repository.ProductRepository;
import com.mrc.backend.security.CurrentUserProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

/*
 * Sipariş oluşturma ve işlem geçmişi (hocanın 3. maddesi).
 */
@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final ProductOptionRepository optionRepository;
    private final PaymentValidator paymentValidator;
    private final CurrentUserProvider currentUser;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository,
                        ProductOptionRepository optionRepository, PaymentValidator paymentValidator,
                        CurrentUserProvider currentUser) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.optionRepository = optionRepository;
        this.paymentValidator = paymentValidator;
        this.currentUser = currentUser;
    }

    /*
     * NOT: Fiyat güvenliği burada.
     * 1) İstemciden sadece ürün ID'si, seçenek ID'leri ve adet gelir.
     * 2) Fiyat = veritabanındaki taban fiyat + seçeneklerin ek fiyatları (SUNUCUDA hesaplanır).
     * 3) Seçeneğin gerçekten o ürüne ait olduğu kontrol edilir.
     * 4) Stok yeterli değilse sipariş reddedilir; yeterliyse stok düşülür.
     * 5) Hepsi tek @Transactional içinde: bir adım hata verirse hiçbiri kaydedilmez.
     */
    @Transactional
    public OrderDtos.OrderDto create(OrderDtos.CreateRequest req) {
        paymentValidator.validate(req.payment()); // ödeme bilgisi uygun değilse burada durur

        User user = currentUser.getCurrentUser();
        Order order = new Order();
        order.setUser(user);
        order.setStatus(OrderStatus.PREPARING);
        BigDecimal total = BigDecimal.ZERO;

        for (OrderDtos.CartItem item : req.items()) {
            Product product = productRepository.findById(item.productId())
                    .filter(Product::isActive)
                    .orElseThrow(() -> new NotFoundException("Product not found"));

            List<ProductOption> options = loadOptions(product, item.optionIds());

            if (product.getStock() < item.quantity()) {
                throw new BadRequestException(product.getName() + ": not enough stock");
            }
            product.setStock(product.getStock() - item.quantity());

            BigDecimal unitPrice = product.getBasePrice();
            for (ProductOption o : options) {
                unitPrice = unitPrice.add(o.getExtraPrice());
            }
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(item.quantity()));

            OrderItem line = new OrderItem();
            line.setOrder(order);
            line.setProduct(product);
            line.setProductName(product.getName());
            line.setSelectedOptions(options.stream().map(ProductOption::getValue).collect(Collectors.joining(" · ")));
            line.setQuantity(item.quantity());
            line.setUnitPrice(unitPrice);
            line.setLineTotal(lineTotal);
            order.getItems().add(line);

            total = total.add(lineTotal);
        }
        order.setTotalAmount(total);
        return OrderDtos.OrderDto.from(orderRepository.save(order));
    }

    // Seçilen seçenekleri yükler ve kurallara uyduğunu kontrol eder
    private List<ProductOption> loadOptions(Product product, List<Long> optionIds) {
        if (optionIds == null || optionIds.isEmpty()) {
            return List.of();
        }
        Set<Long> uniqueIds = new LinkedHashSet<>(optionIds);
        List<ProductOption> options = optionRepository.findAllById(uniqueIds);
        if (options.size() != uniqueIds.size()) {
            throw new BadRequestException("Invalid option");
        }
        Set<String> groups = new HashSet<>();
        for (ProductOption o : options) {
            if (!o.getProduct().getId().equals(product.getId())) {
                throw new BadRequestException("Option does not belong to this product");
            }
            if (!groups.add(o.getGroupName())) {
                throw new BadRequestException("Only one option per group can be selected");
            }
        }
        return options;
    }

    // Hesabım > Siparişlerim: kullanıcı SADECE kendi siparişlerini görür (kullanıcı token'dan gelir, istekten değil)
    @Transactional(readOnly = true)
    public List<OrderDtos.OrderDto> myOrders() {
        Long userId = currentUser.getCurrentUser().getId();
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream().map(OrderDtos.OrderDto::from).toList();
    }

    // ---- Şirket paneli ----
    @Transactional(readOnly = true)
    public List<OrderDtos.OrderDto> all() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream().map(OrderDtos.OrderDto::from).toList();
    }

    @Transactional
    public OrderDtos.OrderDto updateStatus(Long id, OrderStatus status) {
        Order o = orderRepository.findById(id).orElseThrow(() -> new NotFoundException("Order not found"));
        o.setStatus(status);
        return OrderDtos.OrderDto.from(o);
    }
}
