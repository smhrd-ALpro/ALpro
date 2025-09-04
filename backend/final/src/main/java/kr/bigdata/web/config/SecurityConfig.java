package kr.bigdata.web.config;

import kr.bigdata.web.jwt.JwtProvider;
import kr.bigdata.web.jwt.JwtAuthFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Autowired
    private JwtProvider jwtProvider;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf().disable() // CSRF 보호 끔 (API 개발 시 주로 비활성화)
            .cors().and()     // CORS 설정 (기본)
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS)) // 세션 사용 안함(JWT 방식)
            .authorizeHttpRequests(authz -> authz
            		.requestMatchers("/controller/api/user/login").permitAll()
            		// ―― (1) 관리자 전용 ―――――――――――――――――――――――――――
            	    .requestMatchers("/controller/api/admin/**").hasRole("ADMIN") 
            		 .requestMatchers(
            				 "/controller/api/user/**",
         	                "/controller/api/company/**",
         	                "/controller/api/department/**",
         	                "/api/aluminum-price/**",
         	                "/api/mypage/user",
         	                "/api/mypage/company",
         	                "/api/mypage/**",
         	                "/api/mypage/experiments/**",
         	                "/web/fastapi/strength",
         	                "/payment/**"
            			    ).permitAll() // 인증 불필요 엔드포인트
            			    .anyRequest().authenticated()
            			)
            .formLogin().disable() // 스프링 기본 로그인폼 끔
            // ★ JWT 인증 필터 추가 (항상 마지막에!)
            .addFilterBefore(new JwtAuthFilter(jwtProvider), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
