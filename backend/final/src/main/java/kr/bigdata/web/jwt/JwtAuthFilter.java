package kr.bigdata.web.jwt;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.List;

/**
 * JWT 인증 필터
 * - Authorization: Bearer {token} 헤더에서 JWT 추출 및 검증
 * - 실제 인증객체 설정 등은 확장 가능
 */
public class JwtAuthFilter extends OncePerRequestFilter {
    private final JwtProvider jwtProvider;

    public JwtAuthFilter(JwtProvider jwtProvider) {
        this.jwtProvider = jwtProvider;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {
        String uri = request.getRequestURI();
        System.out.println("요청 URI = " + uri);

        if (
                uri.startsWith("/controller/api/user/")
                || uri.startsWith("/controller/api/company/")
                || uri.startsWith("/controller/api/department/")
                || uri.startsWith("/api/aluminum-price/")
                || uri.startsWith("/api/mypage/user")
            ) {
                System.out.println("====[JwtAuthFilter] 로그인/회원가입/검증 URI 무조건 통과====");
                filterChain.doFilter(request, response);
                return;
            }

        // 이하 기존 로직
        String bearer = request.getHeader("Authorization");
        System.out.println("🔥 Authorization Header: " + bearer);
        if (bearer != null && bearer.startsWith("Bearer ")) {
            String token = bearer.substring(7);
            if (jwtProvider.validateToken(token)) {
                String userId = jwtProvider.getUserIdFromToken(token);
                String role = jwtProvider.getRoleFromToken(token);
                System.out.println("✅ 토큰 유효, 로그인 ID = " + userId);
             // ✅ 최소 권한 1개라도 넣어줘야 인증된 사용자로 처리됨
                Authentication auth = new UsernamePasswordAuthenticationToken(
                    userId,
                    null,
                    List.of(new SimpleGrantedAuthority("ROLE_" + role.toUpperCase())) // or your actual role
                );
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
        }
        filterChain.doFilter(request, response);
    }

}