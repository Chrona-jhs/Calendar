package com.sh.calendar_api.auth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * JWT 인증 필터 역할을 수행하는 클래스입니다.
 * 클라이언트 요청에서 JWT 토큰을 확인하고 유효하면 인증 정보를 SecurityContext에 저장합니다.
 * 이 필터는 요청당 한 번만 실행되도록 OncePerRequestFilter를 상속합니다.
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    // JWT 토큰 생성 및 검증을 담당하는 컴포넌트
    private final JwtProvider jwtProvider;
    // DB 접근 대신 Spring Security에서 제공하는 UserDetailsService를 사용하여 사용자 정보를 조회
    private final UserDetailsService userDetailsService;

    @Autowired
    public JwtAuthenticationFilter(JwtProvider jwtProvider, UserDetailsService userDetailsService) {
        this.jwtProvider = jwtProvider;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String requestURI = request.getRequestURI();
        // /auth/** 경로는 인증이 필요 없는 엔드포인트이므로 필터를 적용하지 않고 바로 다음 필터로 넘깁니다.
        if (new AntPathRequestMatcher("/auth/**").matches(request)) {
            filterChain.doFilter(request, response);
            return;
        }

        // HTTP 요청 헤더 중 Authorization 헤더를 확인합니다.
        // 이 헤더는 보통 "Bearer {JWT 토큰}" 형태로 전달됩니다.
        String authHeader = request.getHeader("Authorization");
        String token = null;
        // "Bearer "로 시작하는지 확인하여 JWT 토큰 부분만 추출합니다.
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7);
        }

        try {
            // 토큰이 존재하고 유효한지 검증합니다.
            // jwtProvider.validateToken()은 토큰의 서명, 만료시간 등을 체크하는 메서드입니다.
            if (token != null && jwtProvider.validateToken(token)) {
                // 토큰에서 사용자 이메일을 추출합니다.
                String email = jwtProvider.getEmailFromToken(token);
                // UserDetailsService를 통해 DB에 직접 접근하지 않고 사용자 정보를 조회합니다.
                UserDetails userDetails = userDetailsService.loadUserByUsername(email);
                // 인증 객체를 생성하여 SecurityContext에 저장합니다.
                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                // SecurityContextHolder는 현재 실행 중인 스레드에 인증 정보를 저장하는 역할을 합니다.
                // 이후 Spring Security가 인증 정보를 참조할 수 있도록 합니다.
                SecurityContextHolder.getContext().setAuthentication(authentication);
            }
        } catch (Exception e) {
            // 예외 발생 시 인증 정보를 초기화하여 보안을 유지합니다.
            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);
    }
}