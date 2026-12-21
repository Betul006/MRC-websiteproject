package com.mrc.backend.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;

/*
 * Firebase Admin SDK bağlantısı.
 * Gizli servis hesabı anahtarı (JSON) proje klasöründe DEĞİL; yolu FIREBASE_CREDENTIALS ortam değişkeninden okunur.
 * NOT: Anahtar koda ve GitHub'a girmez. Backend bu anahtarla, frontend'den gelen giriş token'larının
 * gerçekten Firebase tarafından verildiğini doğrular.
 */
@Configuration
public class FirebaseConfig {

    @Value("${firebase.credentials-path}")
    private String credentialsPath;

    @Bean
    public FirebaseAuth firebaseAuth() throws IOException {
        if (FirebaseApp.getApps().isEmpty()) {
            try (InputStream in = new FileInputStream(credentialsPath)) {
                FirebaseOptions options = FirebaseOptions.builder()
                        .setCredentials(GoogleCredentials.fromStream(in))
                        .build();
                FirebaseApp.initializeApp(options);
            }
        }
        return FirebaseAuth.getInstance();
    }
}
