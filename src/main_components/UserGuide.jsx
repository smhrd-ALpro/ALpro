import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, Settings, BarChart3, FileText, AlertCircle, CheckCircle, User, Database, Cpu, Sparkles, Zap, Shield, TrendingUp, PlayCircle, Download, Clock, Target } from 'lucide-react';
import '../main_style/UserGuide.css';
import { useNavigate, useLocation } from 'react-router-dom';

const UserGuide = () => {
  const [activeSection, setActiveSection] = useState('overview');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  
  useEffect(() => {
    // 로그인 상태 확인
    const checkLoginStatus = () => {
      const token = localStorage.getItem('jwt_token');
      const user = localStorage.getItem('user');
      setIsLoggedIn(!!(token && user));
    };

    checkLoginStatus();
    // 로그인 상태 변경을 감지하는 이벤트 리스너 추가
    window.addEventListener('loginStatusChanged', checkLoginStatus);
    
    return () => {
      window.removeEventListener('loginStatusChanged', checkLoginStatus);
    };
  }, []);

  const handleStartClick = () => {
    if (isLoggedIn) {
      navigate('/laboratory');
    } else {
      navigate('/login', { state: { from: location.pathname } });
    }
  };

  const sections = [
    { id: 'overview', title: '서비스 개요', icon: <BarChart3 size={18} /> },
    { id: 'howto', title: '사용 방법', icon: <Settings size={18} /> },
    { id: 'contact', title: '문의하기', icon: <User size={18} /> }
  ];
  
  const handleInquiryClick = () => {
    navigate('/question');
  };

  const renderContent = () => {
    switch(activeSection) {
      case 'overview':
        return (
          <div className="guide-content-section">
            {/* Hero Section */}
            <div className="guide-hero-section">
              <div className="guide-hero-content">
                <div className="guide-hero-badge">
                  <Cpu size={16} />
                  <span>AI-Powered</span>
                </div>
                <h1 className="guide-hero-title">
                  알루미늄 합금 열처리 예측 플랫폼
                </h1>
                <p className="guide-hero-description">
                  최신 AI 기술로 알루미늄 합금의 기계적 특성을 정확하게 예측하고, 
                  최적의 열처리 조건을 빠르게 찾아보세요.
                </p>
                <div className="guide-hero-actions">
                  <button className="guide-btn-primary" onClick={handleStartClick}>
                    <PlayCircle size={16} />
                    시작하기
                  </button>
                </div>
              </div>
              <div className="guide-hero-visual">
                <div className="guide-hero-card">
                  <div className="guide-hero-card-header">
                    <div className="guide-hero-card-icon">
                      <TrendingUp size={20} />
                    </div>
                    <span>실시간 예측</span>
                  </div>
                  <div className="guide-hero-card-content">
                    <div className="guide-metric">
                      <span className="guide-metric-value">5000+</span>
                      <span className="guide-metric-label">데이터</span>
                    </div>
                    <div className="guide-metric">
                      <span className="guide-metric-value">약 5분</span>
                      <span className="guide-metric-label">분석 시간</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Features Grid */}
            <div className="guide-features-section">
              <div className="guide-section-header">
                <h2>핵심 기능</h2>
                <p>AI 기반 예측 시스템의 주요 특징</p>
              </div>
              <div className="guide-features-grid">
                <div className="guide-feature-card guide-primary">
                  <div className="guide-feature-icon">
                    <Zap size={24} />
                  </div>
                  <h3>AI 기반 합금 설계</h3>
                  <p>AI 알고리즘을 통한 최적 합금 조성 예측합니다.</p>
                </div>
                
                <div className="guide-feature-card guide-secondary">
                  <div className="guide-feature-icon">
                    <BarChart3 size={24} />
                  </div>
                  <h3>실시간 시각화</h3>
                  <p>예측 결과를 차트로 한눈에 파악할 수 있습니다</p>
                </div>
                
                <div className="guide-feature-card guide-tertiary">
                  <div className="guide-feature-icon">
                    <Shield size={24} />
                  </div>
                  <h3>생산성 향상</h3>
                  <p>비용절감 및 생산성이 향상됩니다</p>
                </div>
              </div>
            </div>

            {/* Stats Section */}
            <div className="guide-stats-section">
              <div className="guide-stats-grid">
                <div className="guide-stat-item">
                  <div className="guide-stat-value">5000+</div>
                  <div className="guide-stat-label">데이터 수</div>
                </div>
                <div className="guide-stat-item">
                  <div className="guide-stat-value">7</div>
                  <div className="guide-stat-label">지원 합금 시리즈</div>
                </div>
                <div className="guide-stat-item">
                  <div className="guide-stat-value">5분</div>
                  <div className="guide-stat-label">평균 분석 시간</div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'howto':
        return (
          <div className="guide-content-section">
            <div className="guide-section-header">
              <h2>사용 방법</h2>
              <p>4단계로 간단하게 AI 예측 결과를 확인하세요</p>
            </div>
            
            <div className="guide-steps-container">
              <div className="guide-steps-list">
                <div className="guide-step-item">
                  <div className="guide-step-number">1</div>
                  <div className="guide-step-content">
                    <h3>기계적 성질 입력</h3>
                    <p>인장강도, 항복강도, 경도, 연신율을 정확히 입력합니다</p>
                  </div>
                </div>
                
                <div className="guide-step-item">
                  <div className="guide-step-number">2</div>
                  <div className="guide-step-content">
                    <h3>AI 예측 실행</h3>
                    <p>최신 머신러닝 모델이 입력 조건을 종합 분석하여 예측을 수행합니다</p>
                    <div className="guide-step-details">
                      <span className="guide-detail-tag">약 30초 내외의 고속 분석</span>
                      <span className="guide-detail-tag">실시간 진행률 표시</span>
                    </div>
                  </div>
                </div>
                
                <div className="guide-step-item">
                  <div className="guide-step-number">3</div>
                  <div className="guide-step-content">
                    <h3>결과 확인 및 출력</h3>
                    <p>예측된 합금성분과 열처리 조건을 시각화를 통해 확인합니다</p>
                    <div className="guide-step-details">
                      <span className="guide-detail-tag">차트 시각화</span>
                      <span className="guide-detail-tag">PDF 출력</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'contact':
        return (
          <div className="guide-content-section">
            <div className="guide-section-header">
              <h2>문의하기</h2>
              <p>서비스 팀이 언제든 도움을 드립니다</p>
            </div>
            
            <div className="guide-contact-grid">
              <div className="guide-contact-card guide-primary">
                <div className="guide-contact-header">
                  <div className="guide-contact-icon">
                    <Settings size={20} />
                  </div>
                  <div>
                    <h3>기술 지원</h3>
                    <p>서비스 이용 중 궁금한 점이 있으시면 언제든 연락주세요</p>
                  </div>
                </div>
              </div>

              <div className="guide-contact-card guide-secondary">
                <div className="guide-contact-header">
                  <div className="guide-contact-icon">
                    <User size={20} />
                  </div>
                  <div>
                    <h3>가입 문의</h3>
                    <p>기업용 담당자 가입 서비스</p>
                  </div>
                </div>
              </div>

              <div className="guide-contact-card guide-tertiary">
                <div className="guide-contact-header">
                  <div className="guide-contact-icon">
                    <AlertCircle size={20} />
                  </div>
                  <div>
                    <h3>운영 시간</h3>
                  </div>
                </div>
                <div className="guide-contact-info">
                  <p>평일: 09:00 - 18:00</p>
                  <p>토요일: 09:00 - 13:00</p>
                  <p>일요일 및 공휴일: 휴무</p>
                </div>
              </div>

              <div className="guide-contact-card guide-quaternary">
                <div className="guide-contact-header">
                  <div className="guide-contact-icon">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3>온라인 문의</h3>
                    <p>24시간 문의사항 접수</p>
                  </div>
                </div>
                <button className="guide-contact-button" onClick={handleInquiryClick}>
                  문의 양식 작성하기
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="guide-user-guide">
      {/* Header with Navigation */}
      <div className="guide-header">
        <div className="guide-header-content">
          
          <nav className="guide-nav-tabs">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`guide-nav-tab ${activeSection === section.id ? 'guide-active' : ''}`}
              >
                <span className="guide-nav-tab-icon">
                  {section.icon}
                </span>
                <span className="guide-nav-tab-text">
                  {section.title}
                </span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="guide-main-content">
        <div className="guide-content-wrapper">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default UserGuide;