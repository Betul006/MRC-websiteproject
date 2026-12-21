package com.mrc.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/*
 * GROQ YAPAY ZEKA BAĞLANTISI
 * Groq, ücretsiz planı olan bir yapay zeka servisi. OpenAI ile aynı biçimde çalışır:
 * POST https://api.groq.com/openai/v1/chat/completions adresine mesajları gönderiyoruz, cevap metni geliyor.
 *
 * GÜVENLİK: API anahtarı koda YAZILMAZ. Ortam değişkeninden (GROQ_API_KEY) okunur,
 * application.properties'te sadece ${GROQ_API_KEY:} yazar. Böylece anahtar GitHub'a gitmez.
 *
 * Anahtar yoksa ya da Groq cevap vermezse (internet yok, kota doldu = 429 hatası) chat() null döner.
 * Bu durumda servisler kendi kural tabanlı yedek cevaplarını kullanır, site çalışmaya devam eder.
 */
@Component
public class GroqClient {

    private static final Logger log = LoggerFactory.getLogger(GroqClient.class);

    private final String apiKey;
    private final String model;
    private final RestClient restClient;

    public GroqClient(@Value("${app.groq.api-key:}") String apiKey,
                      @Value("${app.groq.model:openai/gpt-oss-20b}") String model) {
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.model = model;
        // Zaman aşımı: Groq 20 saniyede cevap vermezse beklemeyi bırak (sayfa donmasın)
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(20000);
        this.restClient = RestClient.builder()
                .baseUrl("https://api.groq.com/openai/v1")
                .requestFactory(factory)
                .build();
    }

    // Anahtar tanımlı mı? (Tanımlı değilse yapay zeka hiç çağrılmaz)
    public boolean isEnabled() {
        return !apiKey.isBlank();
    }

    /*
     * system: yapay zekaya verilen talimat (kurallar, ürün listesi...)
     * messages: sohbet geçmişi, her biri { role: "user" | "assistant", content: "..." }
     * Dönüş: yapay zekanın cevap metni, hata olursa null.
     */
    public String chat(String system, List<Map<String, String>> messages) {
        if (!isEnabled()) {
            return null;
        }
        try {
            List<Map<String, String>> all = new ArrayList<>();
            all.add(Map.of("role", "system", "content", system));
            all.addAll(messages);

            Map<String, Object> body = new HashMap<>();
            body.put("model", model);
            body.put("messages", all);
            body.put("temperature", 0.3);           // düşük = daha tutarlı, daha az "uydurma" cevap
            body.put("max_completion_tokens", 800); // cevabın en fazla uzunluğu
            if (model.startsWith("openai/gpt-oss")) {
                body.put("reasoning_effort", "low"); // bu model önce düşünür; "low" = hızlı cevap
            }

            Map<?, ?> response = restClient.post()
                    .uri("/chat/completions")
                    .header("Authorization", "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(Map.class);

            // Cevabın içinden metni çıkar: choices[0].message.content
            List<?> choices = (List<?>) response.get("choices");
            Map<?, ?> message = (Map<?, ?>) ((Map<?, ?>) choices.get(0)).get("message");
            Object content = message.get("content");
            return content == null ? null : content.toString().trim();
        } catch (Exception e) {
            // Anahtarı ya da kişisel bilgiyi loga yazmıyoruz, sadece hatanın türünü
            log.warn("Groq isteği başarısız, yedek cevap kullanılacak: {}", e.getClass().getSimpleName());
            return null;
        }
    }
}
