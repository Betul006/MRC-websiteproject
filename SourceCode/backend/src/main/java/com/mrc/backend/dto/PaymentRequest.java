package com.mrc.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/*
 * DTO KATMANI
 * DTO (Data Transfer Object) = frontend ile backend arasında taşınan veri kalıbı.
 * Entity'yi doğrudan dışarı açmayız; sadece gerekli alanları DTO ile göndeririz/alırız.
 * NOT (neden DTO?): 1) Gizli alanlar (firebaseUid, version) dışarı sızmaz.
 * 2) İstemci göndermemesi gereken alanları (fiyat, rol, durum) gönderemez.
 * 3) @NotBlank, @Pattern gibi kurallarla gelen veri sunucuda doğrulanır.
 *
 * Bu DTO demo ödeme formudur. Kart bilgileri sadece biçim olarak kontrol edilir,
 * HİÇBİR YERE KAYDEDİLMEZ ve gerçek çekim yapılmaz.
 */
public record PaymentRequest(
        @NotBlank(message = "Name on card is required") String cardHolder,
        @NotBlank @Pattern(regexp = "^[0-9 ]{16,19}$", message = "Card number must be 16 digits") String cardNumber,
        @NotBlank @Pattern(regexp = "^(0[1-9]|1[0-2])/[0-9]{2}$", message = "Expiry must be in MM/YY format") String expiry,
        @NotBlank @Pattern(regexp = "^[0-9]{3}$", message = "Security code must be 3 digits") String cvc
) {}
