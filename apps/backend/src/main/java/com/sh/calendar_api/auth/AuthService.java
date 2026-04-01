package com.sh.calendar_api.auth;

import com.sh.calendar_api.user.UserEntity;
import com.sh.calendar_api.user.UserRepository;
import com.sh.calendar_api.user.UserRole;
import com.sh.calendar_api.user.AuthProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.sh.calendar_api.global.exception.CustomException;
import com.sh.calendar_api.global.error.ErrorCode;
import org.springframework.security.authentication.BadCredentialsException;

// Google API Client 라이브러리
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;

import java.util.Collections;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final JwtProvider jwtProvider;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    // 프론트엔드와 동일한 구글 클라이언트 ID
    private final String GOOGLE_CLIENT_ID = "660243730355-gguu49undb138bsrov0vm5kif6qt4h1t.apps.googleusercontent.com";

    public AuthService(UserRepository userRepository, JwtProvider jwtProvider,
                       PasswordEncoder passwordEncoder, AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.jwtProvider = jwtProvider;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
    }

    /**
     * Auth v2 - 구글 ID 토큰 검증 및 로그인/회원가입 처리
     */
    public LoginResponse loginWithGoogle(String idTokenString, String clientIp) {
        try {
            // 1. 구글 ID 토큰 검증기 설정
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), new GsonFactory())
                    .setAudience(Collections.singletonList(GOOGLE_CLIENT_ID))
                    .build();

            // 2. 토큰 검증 실행
            GoogleIdToken idToken = verifier.verify(idTokenString);

            if (idToken == null) {
                // 토큰이 유효하지 않거나 위조된 경우
                throw new CustomException(ErrorCode.INVALID_REQUEST);
            }

            // 3. 유저 정보 추출 (이메일, 이름, 구글 고유ID)
            GoogleIdToken.Payload payload = idToken.getPayload();
            String email = payload.getEmail();
            String name = (String) payload.get("name");
            String googleId = payload.getSubject();

            // 4. DB 확인 및 처리 (없으면 회원가입, 있으면 로그인)
            UserEntity user = userRepository.findByEmail(email)
                    .orElseGet(() -> {
                        UserEntity newUser = UserEntity.builder()
                                .email(email)
                                .name(name)
                                .role(UserRole.USER)
                                .provider(AuthProvider.GOOGLE)
                                .providerId(googleId)
                                .password(null) // 구글 로그인은 비밀번호가 필요 없음
                                .build();
                        return userRepository.save(newUser);
                    });

            // 5. 마지막 로그인 정보 업데이트
            user.updateLastLogin(clientIp);
            userRepository.save(user);

            // 6. 우리 서비스 전용 JWT 토큰 생성 및 반환
            String token = jwtProvider.createToken(user.getEmail(), user.getRole());
            return new LoginResponse(user, token);

        } catch (Exception e) {
            // 구글 서버 통신 중 에러가 나거나 검증에 실패한 경우
            e.printStackTrace(); // 백엔드 로그 확인용
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Auth v2 - 회원가입 (이메일 기반 로컬 로그인)
     */
    public UserEntity signup(String email, String name, String password) {
        if (userRepository.existsByEmail(email)) {
            throw new CustomException(ErrorCode.AUTH_EMAIL_ALREADY_EXISTS);
        }

        String encodedPassword = passwordEncoder.encode(password);

        UserEntity user = UserEntity.builder()
                .email(email)
                .name(name)
                .password(encodedPassword)
                .role(UserRole.USER)
                .provider(AuthProvider.LOCAL)
                .providerId(null)
                .build();

        return userRepository.save(user);
    }

    /**
     * Auth v2 - 로컬 로그인 (이메일 + 비밀번호)
     */
    public LoginResponse loginWithPassword(String email, String password, String clientIp) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, password)
            );
        } catch (BadCredentialsException e) {
            throw new CustomException(ErrorCode.AUTH_INVALID_PASSWORD);
        }

        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> new CustomException(ErrorCode.AUTH_USER_NOT_FOUND));

        // 마지막 로그인 정보 업데이트
        user.updateLastLogin(clientIp);
        userRepository.save(user);

        String token = jwtProvider.createToken(user.getEmail(), user.getRole());
        return new LoginResponse(user, token);
    }

    /**
     * 로그인 응답을 위한 DTO 클래스
     */
    public static class LoginResponse {
        private final UserEntity user;
        private final String token;

        public LoginResponse(UserEntity user, String token) {
            this.user = user;
            this.token = token;
        }

        public UserEntity getUser() { return user; }
        public String getToken() { return token; }
    }
}