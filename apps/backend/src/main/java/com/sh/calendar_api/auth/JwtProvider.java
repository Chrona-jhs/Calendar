package com.sh.calendar_api.auth;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys; // Key 생성을 위해 추가
import org.springframework.beans.factory.annotation.Value; // 설정값 주입을 위해 추가
import org.springframework.stereotype.Component;
import com.sh.calendar_api.user.UserRole;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
public class JwtProvider {

    // 1. application.properties에서 jwt.secret 값을 가져옴
    @Value("${jwt.secret}")
    private String secretKey;

    // 2. application.properties에서 jwt.expiration 값을 가져옴
    @Value("${jwt.expiration}")
    private long expirationMs;

    // 비밀키를 암호화 객체(Key)로 변환하는 메서드 (반복 사용을 위해 분리)
    private SecretKey getSigningKey() {
        byte[] keyBytes = secretKey.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    // 🔹 토큰 생성
    public String createToken(String email, UserRole role) {
        return Jwts.builder()
                .setSubject(email)
                .claim("role", role.name())
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expirationMs)) // 설정된 시간 사용
                .signWith(getSigningKey(), SignatureAlgorithm.HS256) // 안전한 Key 객체 사용
                .compact();
    }

    // 🔹 토큰에서 이메일 추출
    public String getEmailFromToken(String token) {
        return Jwts.parserBuilder() // parser() 대신 parserBuilder() 권장 (최신 버전)
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject();
    }

    // 🔹 토큰 검증
    public boolean validateToken(String token) {
        try {
            Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            // 토큰이 위조되었거나 만료되었을 때 false 반환
            return false;
        }
    }
}