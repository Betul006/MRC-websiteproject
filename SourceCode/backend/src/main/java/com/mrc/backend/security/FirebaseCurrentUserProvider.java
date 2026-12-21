package com.mrc.backend.security;

import com.mrc.backend.entity.User;
import com.mrc.backend.exception.UnauthorizedException;
import com.mrc.backend.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/*
 * İsteği yapan kullanıcıyı, FirebaseTokenFilter'ın doğrulayıp kaydettiği bilgiden alır.
 * (Paket 2'deki geçici DevCurrentUserProvider'ın yerine geçer.)
 */
@Component
public class FirebaseCurrentUserProvider implements CurrentUserProvider {

    private final UserRepository userRepository;

    public FirebaseCurrentUserProvider(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof AuthUser authUser)) {
            throw new UnauthorizedException("You must sign in to do this");
        }
        return userRepository.findById(authUser.userId())
                .orElseThrow(() -> new UnauthorizedException("User not found"));
    }
}
