package com.mrc.backend.service;

import com.mrc.backend.dto.PaymentRequest;
import com.mrc.backend.exception.BadRequestException;
import org.springframework.stereotype.Component;

import java.time.YearMonth;

/*
 * DEMO ÖDEME kontrolü. Gerçek para çekilmez, kart bilgisi hiçbir yere kaydedilmez ve loglanmaz.
 * Sadece bilgilerin mantıklı olup olmadığına bakılır (16 hane, Luhn algoritması, son kullanma tarihi).
 * NOT: "Ödeme başarılı" kararını tarayıcı değil SUNUCU verir. Gerçek projede burası
 * iyzico / Stripe gibi bir ödeme sağlayıcısına bağlanır.
 */
@Component
public class PaymentValidator {

    public void validate(PaymentRequest payment) {
        String digits = payment.cardNumber().replace(" ", "");
        if (digits.length() != 16 || !luhn(digits)) {
            throw new BadRequestException("Card number is invalid");
        }
        String[] parts = payment.expiry().split("/");
        YearMonth exp = YearMonth.of(2000 + Integer.parseInt(parts[1]), Integer.parseInt(parts[0]));
        if (exp.isBefore(YearMonth.now())) {
            throw new BadRequestException("The card has expired");
        }
    }

    // Luhn algoritması: kart numaralarının son hanesinin doğru olup olmadığını kontrol eden standart yöntem.
    // Demo için örnek geçerli numara: 4242 4242 4242 4242
    private boolean luhn(String digits) {
        int sum = 0;
        boolean doubleIt = false;
        for (int i = digits.length() - 1; i >= 0; i--) {
            int n = digits.charAt(i) - '0';
            if (doubleIt) {
                n *= 2;
                if (n > 9) n -= 9;
            }
            sum += n;
            doubleIt = !doubleIt;
        }
        return sum % 10 == 0;
    }
}
