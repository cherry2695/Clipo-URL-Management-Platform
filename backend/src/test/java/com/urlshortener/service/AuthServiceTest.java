package com.urlshortener.service;

import com.urlshortener.dto.request.LoginRequest;
import com.urlshortener.dto.request.RegisterRequest;
import com.urlshortener.dto.response.AuthResponse;
import com.urlshortener.dto.response.UserResponse;
import com.urlshortener.entity.User;
import com.urlshortener.exception.BadRequestException;
import com.urlshortener.exception.ConflictException;
import com.urlshortener.mapper.EntityMapper;
import com.urlshortener.repository.PasswordResetTokenRepository;
import com.urlshortener.repository.UserRepository;
import com.urlshortener.security.JwtService;
import com.urlshortener.security.TokenBlacklistService;
import com.urlshortener.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordResetTokenRepository resetTokenRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private JwtService jwtService;
    @Mock private TokenBlacklistService tokenBlacklistService;
    @Mock private EntityMapper mapper;

    @InjectMocks
    private AuthService authService;

    private RegisterRequest registerRequest;

    @BeforeEach
    void setUp() {
        registerRequest = new RegisterRequest();
        registerRequest.setName("Alice Mercer");
        registerRequest.setEmail("alice@example.com");
        registerRequest.setPassword("SecurePass123!");
        registerRequest.setConfirmPassword("SecurePass123!");
    }

    @Test
    void registerSuccessCreatesUserWithHashedPassword() {
        when(userRepository.existsByEmailIgnoreCase("alice@example.com")).thenReturn(false);
        when(passwordEncoder.encode("SecurePass123!")).thenReturn("$2a$12$hashed");
        User saved = User.builder().id(1L).name("Alice Mercer").email("alice@example.com").passwordHash("$2a$12$hashed").role("USER").build();
        when(userRepository.save(any(User.class))).thenReturn(saved);
        when(jwtService.generateToken(any(UserPrincipal.class), eq(false))).thenReturn("jwt-token");
        when(jwtService.getExpirationMs(false)).thenReturn(86400000L);
        when(mapper.toUserResponse(saved)).thenReturn(UserResponse.builder().id(1L).name("Alice Mercer").email("alice@example.com").build());

        AuthResponse response = authService.register(registerRequest);

        assertThat(response.getAccessToken()).isEqualTo("jwt-token");
        assertThat(response.getUser().getEmail()).isEqualTo("alice@example.com");
        verify(passwordEncoder).encode("SecurePass123!");
    }

    @Test
    void registerThrowsWhenEmailExists() {
        when(userRepository.existsByEmailIgnoreCase("alice@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(registerRequest))
                .isInstanceOf(ConflictException.class);
        verify(userRepository, never()).save(any());
    }

    @Test
    void registerThrowsWhenPasswordsMismatch() {
        registerRequest.setConfirmPassword("Different123!");

        assertThatThrownBy(() -> authService.register(registerRequest))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void loginThrowsOnBadCredentials() {
        LoginRequest login = new LoginRequest();
        login.setEmail("alice@example.com");
        login.setPassword("wrong");

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenThrow(new BadCredentialsException("Bad credentials"));

        assertThatThrownBy(() -> authService.login(login))
                .isInstanceOf(BadCredentialsException.class);
    }

    @Test
    void loginSucceedsWithValidCredentials() {
        LoginRequest login = new LoginRequest();
        login.setEmail("alice@example.com");
        login.setPassword("SecurePass123!");
        login.setRememberMe(true);

        User user = User.builder().id(1L).name("Alice").email("alice@example.com").passwordHash("hash").role("USER").build();
        UserPrincipal principal = new UserPrincipal(user);
        Authentication auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());

        when(authenticationManager.authenticate(any())).thenReturn(auth);
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(jwtService.generateToken(principal, true)).thenReturn("remember-jwt");
        when(jwtService.getExpirationMs(true)).thenReturn(604800000L);
        when(mapper.toUserResponse(user)).thenReturn(UserResponse.builder().id(1L).email("alice@example.com").build());

        AuthResponse response = authService.login(login);
        assertThat(response.getAccessToken()).isEqualTo("remember-jwt");
        assertThat(response.getExpiresInMs()).isEqualTo(604800000L);
    }
}
