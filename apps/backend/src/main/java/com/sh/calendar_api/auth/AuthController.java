package com.sh.calendar_api.auth;

import com.sh.calendar_api.auth.AuthRequestDTO;
import com.sh.calendar_api.auth.AuthResponseDTO;
import com.sh.calendar_api.user.UserEntity;
import com.sh.calendar_api.global.response.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /**
     * Auth v2 - 비밀번호 기반 회원가입
     * POST /auth/signup
     */
    @PostMapping("/signup")
    public ApiResponse<AuthResponseDTO> signup(@RequestBody AuthRequestDTO request) {
        UserEntity user = authService.signup(
                request.getEmail(),
                request.getName(),
                request.getPassword()
        );

        return ApiResponse.success(new AuthResponseDTO(user));
    }

    /**
     * Auth v2 - 비밀번호 기반 로그인
     * POST /auth/login
     */
    @PostMapping("/login")
    public ApiResponse<AuthResponseDTO> login(@RequestBody AuthRequestDTO request, HttpServletRequest httpRequest) {
        // 클라이언트 IP 추출
        String clientIp = getClientIp(httpRequest);

        // ✅ loginWithPassword 호출
        AuthService.LoginResponse loginResponse = authService.loginWithPassword(
                request.getEmail(),
                request.getPassword(),
                clientIp
        );

        UserEntity user = loginResponse.getUser();
        String token = loginResponse.getToken();

        // ✅ 토큰 포함된 생성자 사용
        AuthResponseDTO response = new AuthResponseDTO(
                user,
                token,  // accessToken
                token   // refreshToken (현재는 동일)
        );

        return ApiResponse.success(response);
    }

    /**
     * Auth v2 - 구글 로그인
     * POST /auth/google
     */
    @PostMapping("/google")
    public ApiResponse<AuthResponseDTO> googleLogin(@RequestBody AuthRequestDTO request, HttpServletRequest httpRequest) {
        // 클라이언트 IP 추출
        String clientIp = getClientIp(httpRequest);

        // 1. Service에서 구글 토큰 검증 및 유저 처리
        AuthService.LoginResponse loginResponse = authService.loginWithGoogle(request.getIdToken(), clientIp);

        UserEntity user = loginResponse.getUser();
        String token = loginResponse.getToken();

        // 2. 응답 생성
        AuthResponseDTO response = new AuthResponseDTO(
                user,
                token,  // accessToken
                token   // refreshToken
        );

        return ApiResponse.success(response);
    }

    /**
     * 클라이언트 IP 추출 (프록시 환경 고려)
     */
    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        // X-Forwarded-For에 여러 IP가 있을 경우 첫 번째 IP 사용
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip;
    }


}