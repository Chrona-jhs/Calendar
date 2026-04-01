package com.sh.calendar_api.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer; // ⭐ 핵심 import
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

// 이 클래스는 스프링 시큐리티 설정을 담당하며, 인증과 권한 부여를 관리합니다.
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Value("${cors.allowed.origins:http://localhost:5173,http://localhost:3000}")
    private String allowedOrigins;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    // HTTP 요청에 대한 보안 필터 체인을 설정하는 메서드
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // 0. CORS 설정 적용
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            // 1. CSRF 보안 비활성화 (Spring Boot 3.x / Security 6.1+ 최신 문법)
            // 🚨 기존 .csrf().disable() 방식은 최신 버전에서 제대로 적용되지 않아 403 에러의 주원인이 됩니다.
            .csrf(AbstractHttpConfigurer::disable)

            // 2. HTTP 요청 권한 설정 (Lambda DSL)
            .authorizeHttpRequests(auth -> auth
                // /auth/** 경로는 인증 없이 무조건 허용 (로그인, 회원가입 등)
                .requestMatchers("/auth/**").permitAll()
                // Swagger 관련 경로들도 인증 없이 허용
                .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                // Preflight 요청은 무조건 허용
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                // 그 외의 모든 요청은 인증 토큰이 있어야 접근 가능
                .anyRequest().authenticated()
            )

            // 3. 세션 설정: 서버에 세션을 저장하지 않도록 Stateless 설정 (JWT 사용 시 필수)
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            // 4. JWT 인증 필터 추가 (기본 로그인 필터보다 먼저 실행되도록 설정)
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        // 환경 변수에서 CORS 허용 오리진 읽기 (콤마로 구분)
        List<String> origins = Arrays.stream(allowedOrigins.split(","))
                .map(String::trim)
                .collect(Collectors.toList());
        config.setAllowedOriginPatterns(origins);
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    // 비밀번호를 암호화할 때 사용할 PasswordEncoder (BCrypt 알고리즘 사용)
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // 사용자 인증 로직을 연결하는 AuthenticationProvider 설정
    // DB에서 유저 정보를 가져오는 서비스(UserDetailsService)와 암호화기(PasswordEncoder)를 연결함
    @Bean
    public AuthenticationProvider authenticationProvider(UserDetailsService userDetailsService, PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder);
        return authProvider;
    }

    // 실제 인증 처리를 담당하는 매니저(AuthenticationManager) 등록
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration) throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
    }
}