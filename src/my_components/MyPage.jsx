import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Activity, TrendingUp, ExternalLink, X } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import axios from 'axios';
import '../my_style/MyPage.css';

const MyPage = () => {
  const navigate = useNavigate();
  const [selectedExperiment, setSelectedExperiment] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [recentExperiments, setRecentExperiments] = useState([]);
  const [allExperiments, setAllExperiments] = useState([]);
  const [priceData, setPriceData] = useState([]);
  const [currentAlPrice, setCurrentAlPrice] = useState(null);
  const [userInfo, setUserInfo] = useState({
    userName: '',
    email: '',
    userType: '',
    createdAt: '',
    busiName: '',
    busiNum: '',
    busiTel: '',
    busiAddr: '',
    deptName: '',
  });

  const [passwordData, setPasswordData] = useState({
    current_pw: '',
    new_pw: '',
    confirm_pw: '',
  });

  // 원소별 색상 매핑 함수 추가
  const getColorForElement = (element) => {
    const colorMap = {
      'Al': '#C0C0C0', // 조금 진한 회색
      'Cu': '#D4A574', // 연한 갈색
      'Mg': '#C8C8C8', // 연한 은색
      'Si': '#B0B0B0', // 연한 회색
      'Fe': '#C4A484', // 연한 베이지
      'Mn': '#A8A8A8', // 연한 회색
      'Zn': '#D2B48C', // 연한 탄색
      'Ti': '#B8B8B8', // 연한 회색
      'Cr': '#A0A0A0', // 연한 회색
      'Ni': '#B8A898'  // 연한 베이지
    };
    return colorMap[element] || '#808080'; // 기본값은 회색
  };

  // 가격 데이터 포맷팅 함수
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price);
  };

  // 날짜 표시 형식 변환
  const formatDisplayDate = (dateString) => {
    const date = new Date(dateString);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  // 가격 데이터 가져오기
  const fetchPriceData = async () => {
    try {
      // 3개월 데이터 가져오기 (차트용)
      const response = await axios.get('http://localhost:8087/web/api/aluminum-price/3months');
      const data = response.data;
      
      console.log('가격 데이터 응답:', data);
      console.log('데이터 길이:', data.length);
      
      // 90일 데이터 변환 (차트에 맞는 형태로)
      const formattedData = data
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .map(item => ({
          date: item.date,
          price: item.alPrice,
          displayDate: formatDisplayDate(item.date)
        }));
      
      setPriceData(formattedData);
      
      // 최신 가격은 별도 API로 가져오기
      try {
        const currentPriceResponse = await axios.get('http://localhost:8087/web/api/aluminum-price/current');
        const currentPriceData = currentPriceResponse.data;
        console.log('최신 가격 데이터:', currentPriceData);
        console.log('최신 날짜:', currentPriceData.date);
        console.log('최신 가격:', currentPriceData.alPrice);
        setCurrentAlPrice(currentPriceData.alPrice);
      } catch (currentPriceErr) {
        console.error('최신 가격 가져오기 실패:', currentPriceErr);
        // 대안: 3개월 데이터에서 최신 가격 추출
        if (data.length > 0) {
          const sortedData = data.sort((a, b) => new Date(b.date) - new Date(a.date));
          const latestPrice = sortedData[0];
          console.log('대안 최신 가격 데이터:', latestPrice);
          setCurrentAlPrice(latestPrice.alPrice);
        }
      }
    } catch (err) {
      console.error('가격 데이터 가져오기 실패:', err);
      // 에러 발생 시 샘플 데이터로 대체
      const sampleData = generateSamplePriceData();
      setPriceData(sampleData);
      
      // 샘플 최신 가격 설정
      if (sampleData.length > 0) {
        setCurrentAlPrice(sampleData[sampleData.length - 1].price);
      }
    }
  };

  // 샘플 가격 데이터 생성 함수
  const generateSamplePriceData = () => {
    const today = new Date();
    const data = [];
    
    for (let i = 89; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      const basePrice = 2450;
      const variation = (Math.random() - 0.5) * 200;
      const price = Math.round((basePrice + variation) * 100) / 100;
      
      data.push({
        date: date.toISOString().split('T')[0],
        price: price,
        displayDate: `${date.getMonth() + 1}/${date.getDate()}`
      });
    }
    
    return data;
  };

  // Y축 범위 계산 함수
  const calculateYAxisDomain = (data) => {
    if (!data || data.length === 0) return ['auto', 'auto'];
    
    const prices = data.map(item => item.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    
    const range = maxPrice - minPrice;
    const padding = range * 0.05;
    
    return [
      Math.max(0, Math.floor(minPrice - padding)),
      Math.ceil(maxPrice + padding)
    ];
  };

  useEffect(() => {
    const raw = JSON.parse(localStorage.getItem('user')) || {};
    const userType = localStorage.getItem('user_type');
    const isCompany = userType === 'company';
    console.log("보내는 busiNum:", raw.busi_num);

    const params = isCompany
      ? { busiNum: raw.busi_num }
      : { userId: raw.user_id };
      
    const token = localStorage.getItem('jwt_token');
    if (!token) return console.error('토큰이 없습니다.');

    const url = isCompany
      ? 'http://localhost:8087/web/api/mypage/company'
      : 'http://localhost:8087/web/api/mypage/user';

   axios.get(url, { params, headers: { Authorization: `Bearer ${token}` } })
      .then(res => {
        const {
          email,
          userName,
          createdAt,
          deptName,
          busiName,
          busiNum,
          busiTel,
          busiAddr,
        } = res.data;

        setUserInfo({
          userType: isCompany
            ? 'company'
            : deptName
              ? 'department'
              : 'personal',
          email,
          userName,
          createdAt,
          busiName,
          busiNum,
          busiTel,
          busiAddr,
          ...(deptName && { deptName }),
        });
      })
      .catch(err => console.error('데이터 가져오기 실패', err));
  }, []);

  const handlePasswordChange = (field, value) => {
    setPasswordData(prev => ({ ...prev, [field]: value }));
  };

  const handlePasswordSubmit = async () => {
    if (passwordData.new_pw !== passwordData.confirm_pw) {
      alert('새 비밀번호가 일치하지 않습니다.');
      return;
    }

    const token = localStorage.getItem('jwt_token');
    const user = JSON.parse(localStorage.getItem('user')) || {};
    const userType = localStorage.getItem('user_type');

    let endpoint = '';
    let payload = {};

    if (userType === 'company') {
      endpoint = 'http://localhost:8087/web/controller/api/company/change-password';
      payload = {
        user_id: user.user_id,
        current_pw: passwordData.current_pw,
        new_pw: passwordData.new_pw
      };
    } else {
      endpoint = 'http://localhost:8087/web/controller/api/user/change-password';
      payload = {
        user_id: user.user_id,
        current_pw: passwordData.current_pw,
        new_pw: passwordData.new_pw
      };
    }

    try {
      const res = await axios.post(endpoint, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(res.data);
      setPasswordData({ current_pw: '', new_pw: '', confirm_pw: '' });
    } catch (err) {
      alert(err.response?.data || '비밀번호 변경 실패');
    }
  };

  const handleExperimentClick = (experiment) => {
    if (selectedExperiment?.id === experiment.id) {
      setSelectedExperiment(null);
    } else {
      console.log('실험 클릭됨:', experiment);
      console.log('실험 상세 데이터:', experiment.detailData);
      console.log('조성 데이터:', experiment.detailData.composition);
      console.log('처리 데이터:', experiment.detailData.treatment);
      setSelectedExperiment(experiment);
    }
  };

  // 기본 차트 데이터 (선택된 실험이 없을 때)
  const defaultCompositionData = [
    { name: 'Al', value: 85.5, color: getColorForElement('Al') },
    { name: 'Cu', value: 4.2, color: getColorForElement('Cu') },
    { name: 'Mg', value: 3.1, color: getColorForElement('Mg') },
    { name: 'Si', value: 2.8, color: getColorForElement('Si') },
    { name: 'Fe', value: 2.4, color: getColorForElement('Fe') },
    { name: 'Mn', value: 2.0, color: getColorForElement('Mn') }
  ];

  const defaultTreatmentData = [
    {
      name: 'Casting',
      melt1: 520,
      melt2: 8.5,
      aging: 180
    },
    {
      name: 'Solution 1',
      melt1: 540,
      melt2: 12.0,
      aging: 24
    }
  ];

  // 가격 데이터 가져오기
  useEffect(() => {
    fetchPriceData();
  }, []);

  // 최근 실험 기록 데이터
  useEffect(() => {
    const token = localStorage.getItem('jwt_token');
    const raw = JSON.parse(localStorage.getItem('user')) || {};
    const isCompany = localStorage.getItem('user_type') === 'company';
  
    const experimentsUrl = isCompany
      ? 'http://localhost:8087/web/api/mypage/experiments/company'
      : 'http://localhost:8087/web/api/mypage/experiments/user';
  
    const params = isCompany
      ? { busiNum: raw.busi_num }
      : { userId: raw.user_id };
  
    axios.get(experimentsUrl, {
      params,
      headers: { Authorization: `Bearer ${token}` }
    })
    .then((res) => {
      console.log('실험 기록 응답:', res.data);
      // API 응답 데이터를 안전하게 매핑
      const mappedExperiments = Array.isArray(res.data) ? res.data.map(exp => {
        // JSON 데이터 파싱
        let detailData = {
          composition: defaultCompositionData,
          treatment: defaultTreatmentData
        };
        
        if (exp.detailDataJson) {
          try {
            const parsedData = JSON.parse(exp.detailDataJson);
            console.log('파싱된 데이터:', parsedData);
            
            // DB에서 오는 materials_data를 composition으로 변환
            if (parsedData.materials_data) {
              const compositionData = parsedData.materials_data.map(item => ({
                name: item.component,
                value: parseFloat(item.percentage),
                color: getColorForElement(item.component)
              }));
              detailData.composition = compositionData;
            }
            
            // DB에서 오는 efficiency_data를 treatment로 변환
            if (parsedData.efficiency_data) {
              const treatmentData = parsedData.efficiency_data.map((item, index) => {
                let name = '';
                let temperature = parseFloat(item.temperature) || 0;
                let duration = parseFloat(item.duration) || 0;
                
                // DB 데이터에 따라 처리 단계 구분
                if (index === 0) {
                  name = '용체화1차';
                } else if (index === 1) {
                  name = '용체화2차';
                } else if (index === 2) {
                  name = '시효경화처리';
                }
                
                return {
                  name: name,
                  melt1: temperature,
                  melt2: duration,
                  aging: temperature,
                  agingTime: duration
                };
              });
              detailData.treatment = treatmentData;
            }
            
            // 기존 방식도 유지 (fallback)
            if (parsedData.composition_data) {
              detailData.composition = parsedData.composition_data;
            }
            if (parsedData.treatment_data) {
              detailData.treatment = parsedData.treatment_data;
            }
            
          } catch (error) {
            console.error('JSON 파싱 오류:', error);
          }
        }
        
        return {
          id: exp.id || 'N/A',
          alloy: exp.alloy || 'N/A',
          temperature: exp.temperature || 0,
          efficiency: exp.efficiency || 0,
          date: exp.date || (exp.created_at ? new Date(exp.created_at).toLocaleDateString() : 'N/A'),
          detailData: detailData
        };
      }) : [];
      setAllExperiments(mappedExperiments);
      setRecentExperiments(mappedExperiments.slice(0, 5));
    })
    .catch((err) => {
      console.error('실험 데이터 가져오기 실패', err);
      setRecentExperiments([]);
      setAllExperiments([]);
    });
  }, []);

  // 현재 선택된 실험의 데이터 또는 기본 데이터
  const currentCompositionData = selectedExperiment ? selectedExperiment.detailData.composition : defaultCompositionData;
  const currentTreatmentData = selectedExperiment ? selectedExperiment.detailData.treatment : defaultTreatmentData;
  const currentPriceData = priceData;

  // 통계 계산 함수들
  const calculateTotalExperiments = () => {
    return allExperiments.length;
  };

  const calculateAverageEfficiency = () => {
    if (allExperiments.length === 0) return 0;
    const totalEfficiency = allExperiments.reduce((sum, exp) => sum + (exp.efficiency || 0), 0);
    return Math.round((totalEfficiency / allExperiments.length) * 10) / 10;
  };

  const calculateThisWeekExperiments = () => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    return allExperiments.filter(exp => {
      const expDate = new Date(exp.date);
      return expDate >= oneWeekAgo;
    }).length;
  };

  return (
    <div className="mypage-container">
      <div className="mypage-content">

    {/* 첫 번째 행: 사용자 정보 + 통계 */}
        <div className="mypage-row">
          <div className="mypage-card mypage-user-card">
            <div className="mypage-card-header">
              <div className="mypage-card-title-section">
                <User className="mypage-card-icon" size={20} />
                <h2 className="mypage-card-title">사용자 정보</h2>
              </div>
              
              <button
                className="mypage-edit-btn"
                onClick={() => setShowPasswordModal(true)}
              >
                🔐 비밀번호 변경
              </button>
            </div>

            {/* 비밀번호 변경 모달 */}
            {showPasswordModal && (
              <div className="mypage-modal-overlay" onClick={() => setShowPasswordModal(false)}>
                <div className="mypage-modal-content" onClick={e => e.stopPropagation()}>
                  <div className="mypage-modal-header">
                    <h3>비밀번호 변경</h3>
                    <button 
                      className="mypage-modal-close"
                      onClick={() => setShowPasswordModal(false)}
                    >
                      <X size={20} />
                    </button>
                  </div>
                  <div className="mypage-modal-body">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <input
                        type="password"
                        placeholder="현재 비밀번호"
                        className="mypage-edit-input"
                        value={passwordData.current_pw}
                        onChange={(e) => handlePasswordChange('current_pw', e.target.value)}
                      />
                      <input
                        type="password"
                        placeholder="새 비밀번호"
                        className="mypage-edit-input"
                        value={passwordData.new_pw}
                        onChange={(e) => handlePasswordChange('new_pw', e.target.value)}
                      />
                      <input
                        type="password"
                        placeholder="새 비밀번호 확인"
                        className="mypage-edit-input"
                        value={passwordData.confirm_pw}
                        onChange={(e) => handlePasswordChange('confirm_pw', e.target.value)}
                      />
                      <button
                        className="mypage-edit-btn"
                        onClick={() => {
                          handlePasswordSubmit();
                          setShowPasswordModal(false);
                        }}
                      >
                        비밀번호 변경
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mypage-card-content">
              <div className="mypage-user-profile-section">
                <div className="mypage-avatar"><User size={32} /></div>
                <div className="mypage-user-info-grid">

                  {/* 이름 (기업회원 제외) */}
                  {userInfo.userType !== 'company' && (
                    <div className="mypage-info-item">
                      <label>이름</label>
                      <span>{userInfo.userName}</span>
                    </div>
                  )}

                  {/* 이메일 (공통) */}
                  <div className="mypage-info-item">
                    <label>이메일</label>
                    <span>{userInfo.email}</span>
                  </div>

                  {/* 회원유형 (공통) */}
                  <div className="mypage-info-item">
                    <label>회원유형</label>
                    <span>
                      {userInfo.userType === 'company' && '기업회원'}
                      {userInfo.userType === 'department' && '부서회원'}
                      {userInfo.userType === 'personal'  && '개인회원'}
                    </span>
                  </div>

                  {/* 가입일 (기업회원 제외) */}
                  {userInfo.userType !== 'company' && (
                    <div className="mypage-info-item">
                      <label>가입일</label>
                      <span>{userInfo.createdAt?.slice(0,10)}</span>
                    </div>
                  )}

                  {/* 기업회원 전용 */}
                  {userInfo.userType === 'company' && (
                    <>
                      <div className="mypage-info-item">
                        <label>회사명</label>
                        <span>{userInfo.busiName}</span>
                      </div>
                      <div className="mypage-info-item">
                        <label>사업자번호</label>
                        <span>{userInfo.busiNum}</span>
                      </div>
                      <div className="mypage-info-item">
                        <label>회사 연락처</label>
                        <span>{userInfo.busiTel}</span>
                      </div>
                      <div className="mypage-info-item">
                        <label>회사 주소</label>
                        <span>{userInfo.busiAddr}</span>
                      </div>
                    </>
                  )}

                  {/* 부서회원 전용 */}
                  {userInfo.userType === 'department' && (
                    <>
                      <div className="mypage-info-item">
                        <label>부서명</label>
                        <span>{userInfo.deptName}</span>
                      </div>
                      <div className="mypage-info-item">
                        <label>소속 회사명</label>
                        <span>{userInfo.busiName}</span>
                      </div>
                      <div className="mypage-info-item">
                        <label>사업자번호</label>
                        <span>{userInfo.busiNum}</span>
                      </div>
                      <div className="mypage-info-item">
                        <label>회사 연락처</label>
                        <span>{userInfo.busiTel}</span>
                      </div>
                      <div className="mypage-info-item">
                        <label>회사 주소</label>
                        <span>{userInfo.busiAddr}</span>
                      </div>
                    </>
                  )}

                </div>
              </div>
            </div>
          </div>

          <div className="mypage-stats-section">
            <div className="mypage-stat-card">
              <div className="mypage-stat-icon">
                <Activity size={24} />
              </div>
              <div className="mypage-stat-content">
                <div className="mypage-stat-value">{calculateTotalExperiments()}</div>
                <div className="mypage-stat-label">총 실험 수</div>
              </div>
            </div>
            <div className="mypage-stat-card">
              <div className="mypage-stat-icon efficiency">
                <TrendingUp size={24} />
              </div>
              <div className="mypage-stat-content">
                <div className="mypage-stat-value">
                  {currentAlPrice ? `$${currentAlPrice.toFixed(2)}` : 'N/A'}
                  {currentAlPrice && <span style={{ fontSize: '14px', fontWeight: 'normal' }}> /톤</span>}
                </div>
                <div className="mypage-stat-label">최근 알루미늄 가격</div>
              </div>
            </div>
            <div className="mypage-stat-card">
              <div className="mypage-stat-icon recent">
                <Activity size={24} />
              </div>
              <div className="mypage-stat-content">
                <div className="mypage-stat-value">{calculateThisWeekExperiments()}</div>
                <div className="mypage-stat-label">이번 주 실험</div>
              </div>
            </div>
          </div>
        </div>

        {/* 두 번째 행: 실시간 업데이트 차트들 - 가로로 3개 배치 */}
        <div className="mypage-charts-row">
          <div className="mypage-card mypage-chart-card">
            <div className="mypage-card-header">
              <div className="mypage-card-title-section">
                <Activity className="mypage-card-icon" size={20} />
                <h2 className="mypage-card-title">
                  {selectedExperiment ? `${selectedExperiment.id} - 합금 조성비` : '합금 조성비'}
                </h2>
              </div>
            </div>
            <div className="mypage-card-content">
              {selectedExperiment ? (
                <>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={currentCompositionData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {currentCompositionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value}%`, '조성비']} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="chart-legend" style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                    {currentCompositionData.map((item, index) => (
                      <div key={index} className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <div
                          className="legend-color"
                          style={{ 
                            backgroundColor: item.color,
                            width: '10px',
                            height: '10px',
                            borderRadius: '2px'
                          }}
                        ></div>
                        <span style={{ fontSize: '11px' }}>{item.name}: {item.value}%</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div style={{ 
                  width: '100%', 
                  height: '280px', 
                  backgroundColor: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb'
                }}>
                  <p style={{ color: '#6b7280', fontSize: '14px' }}>실험을 선택하여 조성비를 확인하세요</p>
                </div>
              )}
            </div>
          </div>

          <div className="mypage-card mypage-chart-card">
            <div className="mypage-card-header">
              <div className="mypage-card-title-section">
                <TrendingUp className="mypage-card-icon" size={20} />
                <h2 className="mypage-card-title">
                  {selectedExperiment ? `${selectedExperiment.id} - 실험 조건` : '실험 조건'}
                </h2>
              </div>
            </div>
            <div className="mypage-card-content">
              {selectedExperiment ? (
                <>
                  {/* 실험 조건 테이블 */}
                  <div className="mypage-treatment-table-container" style={{ marginBottom: '20px' }}>
                    <table className="mypage-treatment-table" style={{ 
                      width: '100%', 
                      borderCollapse: 'collapse', 
                      fontSize: '14px',
                      backgroundColor: 'rgba(255, 255, 255, 0.8)',
                      borderRadius: '8px',
                      overflow: 'hidden'
                    }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f8fafc' }}>
                          <th style={{ padding: '12px', border: '1px solid #e2e8f0', textAlign: 'center', fontWeight: '600' }}>용체화1차</th>
                          <th style={{ padding: '12px', border: '1px solid #e2e8f0', textAlign: 'center', fontWeight: '600' }}>용체화2차</th>
                          <th style={{ padding: '12px', border: '1px solid #e2e8f0', textAlign: 'center', fontWeight: '600' }}>시효경화처리</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ backgroundColor: '#ffffff' }}>
                          <td style={{ padding: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                            {currentTreatmentData[0]?.melt1}°C/{currentTreatmentData[0]?.melt2}h
                          </td>
                          <td style={{ padding: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                            {currentTreatmentData[1]?.melt1}°C/{currentTreatmentData[1]?.melt2}h
                          </td>
                          <td style={{ padding: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                            {currentTreatmentData[2]?.aging}°C/{currentTreatmentData[2]?.agingTime}h
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* 실험 조건 차트 */}
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={currentTreatmentData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis
                        dataKey="name"
                        angle={-45}
                        textAnchor="end"
                        height={60}
                        fontSize={10}
                        stroke="#6b7280"
                      />
                      <YAxis 
                        stroke="#6b7280" 
                        fontSize={10}
                        label={{ 
                          value: '온도 (°C) / 시간 (h)', 
                          angle: -90, 
                          position: 'insideLeft',
                          fontSize: 10,
                          fill: '#6b7280'
                        }} 
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#ffffff', 
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px'
                        }}
                        formatter={(value, name) => {
                          if (name === '용체화1차') return [value + '°C', name];
                          if (name === '용체화2차') return [value + '°C', name];
                          if (name === '시효경화처리') return [value + '°C', name];
                          return [value, name];
                        }}
                      />
                      <Legend 
                        layout="horizontal"
                        verticalAlign="bottom"
                        align="center"
                        wrapperStyle={{ paddingTop: '10px', fontSize: '10px' }}
                      />
                      <Bar dataKey="melt1" fill="#4CAF50" name="용체화1차" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="melt2" fill="#2196F3" name="용체화2차" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="aging" fill="#FF9800" name="시효경화처리" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </>
              ) : (
                <div style={{ 
                  width: '100%', 
                  height: '280px', 
                  backgroundColor: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb'
                }}>
                  <p style={{ color: '#6b7280', fontSize: '14px' }}>실험을 선택하여 조건을 확인하세요</p>
                </div>
              )}
            </div>
          </div>

          <div className="mypage-card mypage-chart-card">
            <div className="mypage-card-header">
              <div className="mypage-card-title-section">
                <TrendingUp className="mypage-card-icon" size={20} />
                <h2 className="mypage-card-title">
                  자재가격 90일 추이
                </h2>
              </div>
            </div>
            <div className="mypage-card-content">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={currentPriceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="displayDate" 
                    stroke="#6b7280"
                    fontSize={10}
                    interval="preserveStartEnd"
                  />
                  <YAxis 
                    stroke="#6b7280"
                    fontSize={10}
                    tickFormatter={(value) => `$${value}`}
                    domain={calculateYAxisDomain(currentPriceData)}
                  />
                  <Tooltip 
                    formatter={(value) => [formatPrice(value), '가격']}
                    labelFormatter={(label) => `날짜: ${label}`}
                    contentStyle={{ 
                      backgroundColor: '#ffffff', 
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px'
                    }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    name="가격 (USD/톤)"
                    dot={false}
                    activeDot={{ r: 4, stroke: '#3b82f6', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* 세 번째 행: 최근 실험 기록 */}
        <div className="mypage-row">
          <div className="mypage-card">
            <div className="mypage-card-header">
              <div className="mypage-card-title-section">
                <Activity className="mypage-card-icon" size={20} />
                <h2 className="mypage-card-title">최근 실험 기록</h2>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div className="mypage-experiment-status">
                  {selectedExperiment ? (
                    <span className="mypage-selected-indicator">
                      {selectedExperiment.id} 선택됨
                    </span>
                  ) : (
                    <span className="mypage-default-indicator">
                      실험을 클릭하여 상세 데이터 보기
                    </span>
                  )}
                </div>
                <button 
                  className="mypage-edit-btn"
                  onClick={() => navigate('/records')}
                >
                  전체 보기 <ExternalLink size={14} style={{ marginLeft: '4px' }}/>
                </button>
              </div>
            </div>
            <div className="mypage-record-card-content">
              <div className="mypage-table-container">
                <table className="mypage-table">
                  <thead>
                    <tr>
                      <th>실험 ID</th>
                      <th>합금</th>
                      <th>날짜</th>
                      <th>상태</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentExperiments.map((exp) => (
                      <tr 
                        key={exp.id} 
                        className={`mypage-table-row ${selectedExperiment?.id === exp.id ? 'selected' : ''}`}
                        onClick={() => handleExperimentClick(exp)}
                      >
                        <td className="mypage-exp-id">
                          <span className="mypage-exp-link">
                            {exp.id}
                          </span>
                        </td>
                        <td>{exp.alloy}</td>
                        <td>{exp.date}</td>
                        <td>
                          <span className="mypage-status-badge completed">완료</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          
      </div>
    </div>
  </div>
  );
};

export default MyPage;