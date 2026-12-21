package com.mrc.backend.security;

import com.google.firebase.auth.FirebaseAuth;
import com.mrc.backend.service.UserService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/*
 * SECURITY KATMANI: hangi adrese kimin erişebileceği burada tanımlanır.
 *
 * - Misafir (giriş yapmamış): ürünleri, projeleri, fiyat aralıklarını görebilir, iletişim formu gönderebilir.
 * - CUSTOMER: sipariş, randevu, teklif, soru ve Hesabım işlemleri.
 * - COMPANY: /api/company/** (şirket paneli). Müşteri girerse 403 alır.
 *
 * NOT: Şirket panelinin koruması SADECE frontend'de değil, burada backend'de de var.
 * Biri tarayıcıdan adresi elle yazsa bile sunucu 403 döndürür.
 */
@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, FirebaseAuth firebaseAuth, UserService userService) throws Exception {
        http
                // Oturum çerezi kullanmıyoruz (her istekte token var), bu yüzden CSRF koruması gerekmiyor
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .httpBasic(b -> b.disable())
                .formLogin(f -> f.disable())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/error").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/products/**", "/api/projects/**", "/api/service-types").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/contact").permitAll()
                        .requestMatchers(HttpMethod.GET, "/uploads/**").permitAll()
                        .requestMatchers("/api/company/**").hasRole("COMPANY")
                        .requestMatchers("/api/**").authenticated()
                        .anyRequest().denyAll())
                .exceptionHandling(e -> e
                        // Giriş yapılmamış -> 401
                        .authenticationEntryPoint((req, res, ex) ->
                                JsonErrorWriter.write(res, 401, "You must sign in to do this"))
                        // Giriş yapılmış ama yetki yok (örn. müşteri şirket paneline girmeye çalışıyor) -> 403
                        .accessDeniedHandler((req, res, ex) ->
                                JsonErrorWriter.write(res, 403, "You do not have permission to access this page")))
                .addFilterBefore(new FirebaseTokenFilter(firebaseAuth, userService), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
