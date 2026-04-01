package com.sh.calendar_api.user;

import com.sh.calendar_api.user.dto.UserUpdateRequest;
import com.sh.calendar_api.user.dto.UserResponse;
import com.sh.calendar_api.global.exception.CustomException;
import com.sh.calendar_api.global.error.ErrorCode;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class UserService {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * 현재 사용자 프로필 조회
     */
    @Transactional(readOnly = true)
    public UserResponse getProfile(String email) {
        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> new CustomException(ErrorCode.AUTH_USER_NOT_FOUND));
        return new UserResponse(user);
    }

    /**
     * 사용자 프로필 업데이트 (이름, 전화번호 변경)
     */
    public UserResponse updateProfile(String email, UserUpdateRequest request) {
        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> new CustomException(ErrorCode.AUTH_USER_NOT_FOUND));

        // 이름 변경
        if (request.getName() != null && !request.getName().trim().isEmpty()) {
            user.setName(request.getName());
        }

        // 전화번호 변경
        if (request.getPhoneNumber() != null) {
            user.setPhoneNumber(request.getPhoneNumber().trim().isEmpty() ? null : request.getPhoneNumber());
        }

        // 비밀번호 변경 (로컬 로그인 사용자만)
        if (request.getCurrentPassword() != null && request.getNewPassword() != null) {
            if (user.getProvider() != AuthProvider.LOCAL) {
                throw new CustomException(ErrorCode.INVALID_REQUEST);
            }

            // 현재 비밀번호 확인
            if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
                throw new CustomException(ErrorCode.INVALID_REQUEST);
            }

            // 새 비밀번호 인코딩 및 설정
            String encodedNewPassword = passwordEncoder.encode(request.getNewPassword());
            user.setPassword(encodedNewPassword);
        }

        userRepository.save(user);
        return new UserResponse(user);
    }

    /**
     * 사용자 이름 변경 (제거됨)
     */
    // 이제 updateProfile에서 처리

    /**
     * 비밀번호 변경 (제거됨)
     */
    // 이제 updateProfile에서 처리
}
