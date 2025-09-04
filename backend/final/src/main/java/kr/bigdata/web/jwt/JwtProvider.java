package kr.bigdata.web.jwt;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;
import java.security.Key;
import java.util.Date;

/**
 * JWT 토큰 발급 및 검증용 유틸 클래스
 */
@Component
public class JwtProvider {
    // (1) 서명용 시크릿키 (실제 서비스에선 환경변수/외부 설정 권장)
    private static final String SECRET = "YOUR_JWT_SECRET_KEY_CHANGE_THIS_TO_LONGER_ONE!!";
    private static final long EXPIRATION_MS = 1000 * 60 * 60 * 12; // 12시간

    private final Key key = Keys.hmacShaKeyFor(SECRET.getBytes());
    
    /**
     * (2) 토큰 생성
     * @param userId 토큰 subject(사용자 식별자)
     * @return JWT 문자열
     */
    public String createToken(String userId) {
        // 필요하면 기본값을 "USER" 대신 "personal" 등으로 변경
        return createToken(userId, "USER");
    }
    
    public String createToken(String userId, String role) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + EXPIRATION_MS);

        return Jwts.builder()
                .setSubject(userId)
                .claim("role", role) 
                .setIssuedAt(now)
                .setExpiration(expiry)
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * (3) 토큰에서 사용자 아이디 추출
     */
    public String getUserIdFromToken(String token) {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
        return claims.getSubject();
    }
    
    public String getRoleFromToken(String token) {            // ★ 추가
        Claims c = Jwts.parserBuilder().setSigningKey(key).build()
                      .parseClaimsJws(token).getBody();
        return (String) c.get("role");
    }
    
    /**
     * (4) 토큰 유효성 검증
     */
    public boolean validateToken(String token) {
        try {
            Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }
}
