import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../bar_style/Header.css';

const Header = ({ sidebarOpen, setSidebarOpen }) => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [userType, setUserType] = useState(null);

  const updateLoginStatus = () => {
    const token = localStorage.getItem('jwt_token');
    const user = localStorage.getItem('user');
    const type = localStorage.getItem('user_type');

    if (token && user) {
      setIsLoggedIn(true);
      setUserInfo(JSON.parse(user));
      setUserType(type);
    } else {
      setIsLoggedIn(false);
      setUserInfo(null);
      setUserType(null);
    }
  };

  useEffect(() => {
    updateLoginStatus();
    window.addEventListener('loginStatusChanged', updateLoginStatus);

    return () => {
      window.removeEventListener('loginStatusChanged', updateLoginStatus);
    };
  }, []);

  const handleLoginClick = () => {
    navigate('/login');
  };
  
  const handleInquiryClick = () => {
    navigate('/question');
  };

  const handleEditUserClick = () => {
    navigate('/mypage');
  };

  const handleAdminClick = () => {
    navigate('/admin');
  };

  const getUserName = () => {
    if (!userInfo) return "사용자";
    return userInfo.user_name || userInfo.busi_name || userInfo.dept_name || userInfo.name || "사용자";
  };

  return (
    <div className="mypage-header">
        <span className="welcome-message">
            {isLoggedIn ? `환영합니다, ${getUserName()}님!` : ''}
        </span>
        <div className="mypage-header-actions">
            {isLoggedIn ? (
            <>
                <button className="mypage-notification-btn" onClick={handleInquiryClick}>
                📧 문의하기
                </button>
                <div className="mypage-user-profile">
                <button className="mypage-notification-btn" onClick={handleEditUserClick}>
                    👤 {userInfo?.user_id || '사용자정보'}
                </button>
                </div>
            </>
            ) : (
            <button className="mypage-notification-btn" onClick={handleLoginClick}>
                로그인
            </button>
            )}
        </div>
    </div>
  );
};

export default Header;
