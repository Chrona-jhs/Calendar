package com.sh.calendar_api.auth;

import com.sh.calendar_api.user.UserEntity;
import com.sh.calendar_api.user.UserRepository;
import com.sh.calendar_api.global.exception.CustomException;
import com.sh.calendar_api.global.error.ErrorCode;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections;

/**
 * 이 클래스는 Spring Security의 UserDetailsService를 구현한 커스텀 서비스입니다.
 * 
 * 역할:
 * 데이터베이스에서 사용자 정보를 조회하여 Spring Security가 인증 및 권한 부여를 할 수 있도록 사용자 정보를 제공합니다.
 * 
 * 필요성:
 * Spring Security는 인증 과정에서 사용자 정보를 UserDetailsService를 통해 불러와야 하며,
 * 이 서비스는 이메일(사용자 이름)으로 사용자를 조회하는 로직을 구현합니다.
 * 
 * JWT 및 Spring Security 흐름에서 위치:
 * 사용자가 로그인 시도 시, JWT 토큰 생성 전에 사용자 정보를 조회하는 단계에서 호출됩니다.
 */
@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Autowired
    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * 이메일(사용자 이름)으로 데이터베이스에서 사용자 정보를 조회합니다.
     *
     * @param email 인증에 사용할 이메일(사용자 이름)
     * @return 인증 및 권한 부여에 필요한 UserDetails 객체
     */
    @Override
    public UserDetails loadUserByUsername(String email) {
        UserEntity userEntity = userRepository.findByEmail(email)
                .orElseThrow(() -> new CustomException(ErrorCode.AUTH_USER_NOT_FOUND));

        // UserEntity 객체를 Spring Security가 사용하는 UserDetails 객체로 변환
        GrantedAuthority authority = new SimpleGrantedAuthority(userEntity.getRole().name());

        // Google 로그인 사용자는 password가 null이므로 빈 문자열로 대체
        String password = userEntity.getPassword() != null ? userEntity.getPassword() : "";

        return new org.springframework.security.core.userdetails.User(
                userEntity.getEmail(),
                password,
                Collections.singleton(authority)
        );
    }
}
