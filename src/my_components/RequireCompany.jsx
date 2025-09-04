import { Navigate, useLocation } from 'react-router-dom';
// -----------------------------------------------
// 사업자 전용 라우터 가드
// -----------------------------------------------
// - user_type !== 'company' 이면 /login 으로 강제 이동
// - jwt 토큰이 사라졌을 때도 동일
// -----------------------------------------------

export default function RequireCompany({ children }) {
  const token = localStorage.getItem('jwt_token');
  const userType = localStorage.getItem('user_type');     // 토큰 발급 때 넣어둔 값
  const loc   = useLocation();

  // 토큰 없거나 사업자가 아닌 경우 → /login (현재 페이지 경로 기억)
  if (!token || userType !== 'company') {
    return <Navigate to="/login"  replace state={{ from: loc }} />;
  }
  return children;
} 