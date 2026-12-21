package com.mrc.backend.security;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import com.mrc.backend.entity.User;
import com.mrc.backend.exception.ForbiddenException;
import com.mrc.backend.service.UserService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/*
 * Her istekte BİR KEZ çalışan güvenlik filtresi.
 * 1) "Authorization: Bearer <token>" başlığını okur.
 * 2) Token'ı Firebase Admin SDK ile doğrular (imza, süre, iptal edilmiş mi).
 * 3) Token'daki Firebase kullanıcısını bizim users tablosundaki kayıtla eşleştirir.
 * 4) Kullanıcıyı ve rolünü (ROLE_CUSTOMER / ROLE_COMPANY) Spring Security'ye bildirir.
 * Başlık yoksa ziyaretçi (misafir) sayılır; misafir sadece herkese açık sayfaları görebilir.
 *
 * NOT: Sahte ya da süresi dolmuş token gönderilirse 401 döner. Rol token'dan değil
 * BİZİM VERİTABANIMIZDAN okunur; kullanıcı kendini şirket yapamaz.
 */
public class FirebaseTokenFilter extends OncePerRequestFilter {

    private final FirebaseAuth firebaseAuth;
    private final UserService userService;

    public FirebaseTokenFilter(FirebaseAuth firebaseAuth, UserService userService) {
        this.firebaseAuth = firebaseAuth;
        this.userService = userService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            chain.doFilter(request, response); // giriş yapılmamış: misafir olarak devam
            return;
        }
        try {
            // true = kullanıcının oturumu iptal edildiyse (örn. şifre değişti) token'ı reddet
            FirebaseToken token = firebaseAuth.verifyIdToken(header.substring(7), true);
            User user = userService.syncFromToken(token.getUid(), token.getEmail(), token.getName());

            AuthUser principal = new AuthUser(user.getId(), user.getEmail(), user.getRole());
            var authority = new SimpleGrantedAuthority("ROLE_" + user.getRole().name());
            var authentication = new UsernamePasswordAuthenticationToken(principal, null, List.of(authority));
            SecurityContextHolder.getContext().setAuthentication(authentication);

            chain.doFilter(request, response);
        } catch (FirebaseAuthException | IllegalArgumentException e) {
            SecurityContextHolder.clearContext();
            JsonErrorWriter.write(response, 401, "Your session is invalid or expired, please sign in again");
        } catch (ForbiddenException e) {
            SecurityContextHolder.clearContext();
            JsonErrorWriter.write(response, 403, e.getMessage());
        }
    }
}
