package com.sh.calendar_api.user;

import com.sh.calendar_api.user.dto.UserUpdateRequest;
import com.sh.calendar_api.user.dto.UserResponse;
import com.sh.calendar_api.global.response.ApiResponse;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /**
     * 현재 사용자 프로필 조회
     * GET /api/users/me
     */
    @GetMapping("/me")
    public ApiResponse<UserResponse> getProfile(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ApiResponse.success(
                userService.getProfile(userDetails.getUsername())
        );
    }

    /**
     * 사용자 프로필 업데이트 (이름 변경)
     * PATCH /api/users/me
     */
    @PatchMapping("/me")
    public ApiResponse<UserResponse> updateProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody UserUpdateRequest request
    ) {
        return ApiResponse.success(
                userService.updateProfile(userDetails.getUsername(), request)
        );
    }

    /**
     * 비밀번호 변경
     * PATCH /api/users/me/password
     */
    @PatchMapping("/me/password")
    public ApiResponse<Void> changePassword(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody UserUpdateRequest request
    ) {
        userService.updateProfile(userDetails.getUsername(), request);
        return ApiResponse.success(null);
    }
}
