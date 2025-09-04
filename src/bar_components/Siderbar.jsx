import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../bar_style/Siderbar.css';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userType, setUserType] = useState(null);

  useEffect(() => {
    // 로컬 스토리지에서 로그인 상태 판단
    const checkLoginStatus = () => {
      const user = localStorage.getItem('user');
      const token = localStorage.getItem('jwt_token');
      const type = localStorage.getItem('user_type');
      setIsLoggedIn(!!(user && token));
      setUserType(type);
      
      // 디버깅을 위한 콘솔 로그
      console.log('Sidebar - 로그인 상태 체크:', {
        user: !!user,
        token: !!token,
        userType: type,
        isLoggedIn: !!(user && token)
      });
    };

    // 초기 로그인 상태 체크
    checkLoginStatus();

    // 스토리지 변경 이벤트 리스너 추가
    window.addEventListener('storage', checkLoginStatus);
    
    // 로그인 상태 변경 이벤트 리스너 추가
    window.addEventListener('loginStatusChanged', checkLoginStatus);

    return () => {
      window.removeEventListener('storage', checkLoginStatus);
      window.removeEventListener('loginStatusChanged', checkLoginStatus);
    };
  }, [location, userType]);

  const handleMenuClick = (path) => {
    navigate(path);
  };

  const handleLogout = () => {
    // 모든 인증 데이터 제거
    localStorage.removeItem('user');
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user_type');
    localStorage.removeItem('rememberLogin');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('userId');
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    
    // 메인 페이지로 이동
    navigate('/');
  };

  const menuItems = [
    { icon: '🏠', text: 'Home', id: 'home', path: '/' },
    { icon: '📄', text: 'My Page', id: 'mypage', path: '/mypage' },
    { icon: '📊', text: 'Material Price', id: 'material', path: '/material' },
    { icon: '🧪', text: 'Laboratory', id: 'laboratory', path: '/laboratory' },
    { icon: '📁', text: 'Add File', id: 'addfile', path: '/addfile' },
    { icon: '📋', text: 'My Records', id: 'records', path: '/records' }
  ];

  // admin 사용자에게만 관리자 모드 메뉴 추가
  const adminMenuItems = [
    { icon: '⚙️', text: 'Admin Mode', id: 'admin', path: '/admin' }
  ];

  // 사업자 사용자에게만 Business Admin 메뉴 추가
  const businessAdminMenuItems = [
    { icon: '🏢', text: 'Business Admin', id: 'businessAdmin', path: '/businessAdmin' }
  ];

  // 사용자 유형에 따라 메뉴 구성
  let allMenuItems = menuItems;
  if (userType === 'admin') {
    allMenuItems = [...menuItems, ...adminMenuItems];
  } else if (userType === 'company') {
    allMenuItems = [...menuItems, ...businessAdminMenuItems];
  }
  
  // 디버깅을 위한 콘솔 로그
  console.log('Sidebar - 메뉴 구성:', {
    userType: userType,
    isAdmin: userType === 'admin',
    isCompany: userType === 'company',
    menuCount: allMenuItems.length,
    hasAdminMenu: allMenuItems.some(item => item.id === 'admin'),
    hasBusinessAdminMenu: allMenuItems.some(item => item.id === 'businessAdmin')
  });

  return (
    <div className="bar-container">
      <div className="bar-header">
        <div className="bar-logo">
          <span className="bar-logo-icon">AL</span>
          <span className="bar-logo-text">AL pro</span>
        </div>
      </div>

      <nav className="bar-nav">
        <ul className="bar-menu-list">
          {allMenuItems.map((item) => (
            <li key={item.id} className="bar-menu-item">
              <button 
                className={`bar-menu-button ${location.pathname === item.path ? 'active' : ''}`}
                onClick={() => handleMenuClick(item.path)}
              >
                <span className="bar-menu-icon">{item.icon}</span>
                <span className="bar-menu-text">{item.text}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="bar-footer">
      {isLoggedIn ? (
          <>
            <button className="bar-logout-button" onClick={handleLogout}>
              <span className="bar-logout-icon">🚪</span>
              <span className="bar-logout-text">Log Out</span>
            </button>
          </>
        ) : (
          <button className="bar-logout-button" onClick={() => navigate('/login')}>
            <span className="bar-logout-icon">🔐</span>
            <span className="bar-logout-text">Log In</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default Sidebar;