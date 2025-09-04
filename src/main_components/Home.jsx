import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../main_style/Home.css';


const Home = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [scrollY, setScrollY] = useState(0);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // 로그인 상태 확인
    const checkLoginStatus = () => {
      const token = localStorage.getItem('jwt_token');
      const user = localStorage.getItem('user');
      console.log('Current token:', token); // 디버깅을 위한 로그
      console.log('Current user:', user); // 디버깅을 위한 로그
      setIsLoggedIn(!!(token && user));
    };

    checkLoginStatus();
    // 로그인 상태 변경을 감지하는 이벤트 리스너 추가
    window.addEventListener('loginStatusChanged', checkLoginStatus);
    
    return () => {
      window.removeEventListener('loginStatusChanged', checkLoginStatus);
    };
  }, []);

  const handleQuestionClick = () => {
    navigate('/question');
  };

  const handleGuideClick = () => {
    navigate('/guide');
  };

  const handleLoginClick = () => {
    if (isLoggedIn) {
      navigate('/laboratory');
    } else {
      navigate('/login', { state: { from: location.pathname } });
    }
  };

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="home-hero" id="home">
        <div className="home-hero-content">
          <div className="home-hero-text">
            <h1 className="home-hero-title">
              AI 기반<br />
              <span className="home-highlight">AL합금 열처리</span><br />
              혁신 솔루션
            </h1>
            <p className="home-hero-description">
              인공지능 기술로 AL합금 열처리 공정을 최적화하여<br />
              품질 향상과 비용 절감을 동시에 실현합니다
            </p>
            <div className="home-hero-buttons">
              <button className="home-btn-primary" onClick={handleLoginClick}>
                {isLoggedIn ? '실험실 이동' : '로그인하기'}
              </button>
              <button className="home-btn-secondary" onClick={handleGuideClick}>이용안내</button>
              <button className="home-btn-secondary" onClick={handleQuestionClick}>문의하기</button>
            </div>
          </div>
          <div className="home-hero-visual">
            <div className="home-hero-card">
              <div className="home-card-header">AI 열처리 분석</div>
              <div className="home-card-body">
                <div className="home-chart-placeholder">
                  <div className="home-chart-bars">
                    <div className="home-bar" style={{height: '60%'}}></div>
                    <div className="home-bar" style={{height: '80%'}}></div>
                    <div className="home-bar" style={{height: '45%'}}></div>
                    <div className="home-bar" style={{height: '90%'}}></div>
                    <div className="home-bar" style={{height: '70%'}}></div>
                  </div>
                </div>
                <div className="home-card-stats">
                  <div className="home-stat">
                    <span className="home-stat-value">5000+</span>
                    <span className="home-stat-label">데이터</span>
                  </div>
                  <div className="home-stat">
                    <span className="home-stat-value">35% 이상</span>
                    <span className="home-stat-label">비용절감</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="home-features" id="solution">
        <div className="home-container-inner">
          <div className="home-section-header">
            <h2 className="home-section-title">핵심 솔루션</h2>
            <p className="home-section-description">
              AI 기술로 AL합금 열처리 공정의 모든 단계를 최적화합니다
            </p>
          </div>
          <div className="home-features-grid">
            <div className="home-feature-card">
              <div className="home-feature-icon">🧠</div>
              <h3 className="home-feature-title">지능형 공정 분석</h3>
              <p className="home-feature-description">
                AI 알고리즘으로 최적의 합금 조성 예측 및 열처리 조건을 제안합니다.
              </p>
            </div>
            <div className="home-feature-card">
              <div className="home-feature-icon">🎯</div>
              <h3 className="home-feature-title">생산성 향상</h3>
              <p className="home-feature-description">
                AI 예측 모델을 통해 품질 불량을 사전에 방지하고 비용절감 및 생산성이 향상됩니다.
              </p>
            </div>
            <div className="home-feature-card">
              <div className="home-feature-icon">📊</div>
              <h3 className="home-feature-title">예측적 유지보수</h3>
              <p className="home-feature-description">
                추가 학습을 통해 지속적으로 제품의 품질을 향상시킵니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Technology Section */}
      <section className="home-technology" id="technology">
        <div className="home-container-inner">
          <div className="home-tech-content">
            <div className="home-tech-text">
              <h2 className="home-tech-title">첨단 AI 기술</h2>
              <p className="home-tech-description">
                머신러닝과 빅데이터 분석 기술을 활용하여 AL합금 열처리 공정의 
                복잡한 변수들을 정확하게 예측하고 제어합니다.
              </p>
              <div className="home-tech-features">
                <div className="home-tech-item">
                  <div className="home-tech-item-icon">✓</div>
                  <span>AI 기반 최적의 AL합금 열처리 예측 모델</span>
                </div>
                <div className="home-tech-item">
                  <div className="home-tech-item-icon">✓</div>
                  <span>실시간 데이터 분석</span>
                </div>
                <div className="home-tech-item">
                  <div className="home-tech-item-icon">✓</div>
                  <span>추가학습을 통한 지속가능한 시스템</span>
                </div>
                <div className="home-tech-item">
                  <div className="home-tech-item-icon">✓</div>
                  <span>클라우드 기반 데이터 관리</span>
                </div>
              </div>
            </div>
            <div className="home-tech-visual">
              <div className="home-tech-diagram">
                <div className="home-tech-node home-tech-input">입력 데이터</div>
                <div className="home-tech-arrow">→</div>
                <div className="home-tech-node home-tech-ai">AI 분석</div>
                <div className="home-tech-arrow">→</div>
                <div className="home-tech-node home-tech-output">최적화 결과</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div className="home-container-inner">
          <div className="home-footer-content">
            <div className="home-footer-section">
              <h3 className="home-footer-title">AL pro</h3>
              <p className="home-footer-description">
                인공지능 기반 AL합금 열처리 솔루션
              </p>
            </div>
            <div className="home-footer-section">
              <h4 className="home-footer-heading">메뉴</h4>
              <ul className="home-footer-links">
                <li><a href="/guide">이용안내</a></li>
                <li><a href="/question">문의사항</a></li>
              </ul>
            </div>
            <div className="home-footer-section">
              <h4 className="home-footer-heading">연락처</h4>
              <div className="home-footer-contact">
                <p>이메일: info@aiheattech.com</p>
              </div>
            </div>
          </div>
          <div className="home-footer-bottom">
            <p>&copy; 2025 AL pro. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;