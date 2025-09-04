import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Calendar, Info, ExternalLink, RefreshCw } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../Laboratory_style/Price.css';

const Price = () => {
  const navigate = useNavigate();
  const [priceData, setPriceData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]); // 6개월 월별 데이터 추가
  const [currentPrice, setCurrentPrice] = useState(0);
  const [priceChange, setPriceChange] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [userInfo, setUserInfo] = useState(null);

  // 1. 토큰 가져오기 함수
  const getAuthToken = () => {
    const jwtToken = localStorage.getItem('jwt_token');
    const sessionToken = sessionStorage.getItem('authToken');
    const localToken = localStorage.getItem('authToken');

    return jwtToken || sessionToken || localToken;
  };

  // 2. 사용자 ID 가져오기 함수
  const getUserId = () => {
    const userStr = localStorage.getItem('user');
    const sessionUserId = sessionStorage.getItem('userId');
    const localUserId = localStorage.getItem('userId');

    let userIdFromStorage = null;
    if (userStr) {
      try {
        const userObj = JSON.parse(userStr);
        userIdFromStorage = userObj.user_id || userObj.userId || userObj.id;
      } catch (error) {
        console.error('사용자 정보 파싱 오류:', error);
      }
    }

    return userIdFromStorage || sessionUserId || localUserId;
  };

  // 3. 인증 데이터 제거 함수
  const clearAuthData = () => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user');
    localStorage.removeItem('user_type');
    localStorage.removeItem('rememberLogin');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('userId');
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
  };

  // 4. 사용자 인증 상태 확인 함수
  const checkUserAuth = async () => {
    try {
      setLoading(true);
      setAuthError('');

      const token = getAuthToken();
      const userId = getUserId();

      if (!token || !userId) {
        console.log('토큰 또는 사용자 ID가 없음');
        setIsLoggedIn(false);
        setLoading(false);
        return;
      }

      // 저장된 사용자 정보가 있으면 사용
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          const userData = JSON.parse(userStr);
          setUserInfo(userData);
          setIsLoggedIn(true);
          setLoading(false);
          return;
        } catch (error) {
          console.error('사용자 정보 파싱 오류:', error);
        }
      }

      // 저장된 정보가 없으면 서버에서 조회
      const response = await axios.get('http://localhost:8087/web/api/user/info', {
        params: { user_id: userId },
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data) {
        setUserInfo(response.data);
        setIsLoggedIn(true);
      } else {
        throw new Error('사용자 정보를 찾을 수 없습니다.');
      }

    } catch (error) {
      console.error('사용자 인증 확인 실패:', error);
      
      if (error.response) {
        if (error.response.status === 401) {
          setAuthError('인증이 만료되었습니다. 다시 로그인해주세요.');
          clearAuthData();
        } else if (error.response.status === 403) {
          setAuthError('접근 권한이 없습니다.');
        } else {
          setAuthError('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
        }
      } else {
        setAuthError('서버에 연결할 수 없습니다. 네트워크 연결을 확인해주세요.');
      }
      setIsLoggedIn(false);
    } finally {
      setLoading(false);
    }
  };

  // 컴포넌트 마운트 시 사용자 정보 확인
  useEffect(() => {
    checkUserAuth();
  }, []);

  // 월별 평균 데이터 처리 함수 추가
  const processMonthlyData = (data) => {
    const monthlyMap = new Map();
    
    data.forEach(item => {
      const date = new Date(item.date);
      const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyMap.has(yearMonth)) {
        monthlyMap.set(yearMonth, {
          yearMonth,
          prices: [],
          displayMonth: `${date.getFullYear()}년 ${date.getMonth() + 1}월`
        });
      }
      
      monthlyMap.get(yearMonth).prices.push(item.alPrice);
    });
    
    // 월별 평균 계산 및 정렬
    const monthlyAverage = Array.from(monthlyMap.values())
      .map(month => ({
        month: month.yearMonth,
        displayMonth: month.displayMonth,
        averagePrice: Math.round(month.prices.reduce((sum, price) => sum + price, 0) / month.prices.length * 100) / 100
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6); // 최근 6개월만 사용
    
    return monthlyAverage;
  };

  // MySQL에서 가격 데이터를 가져오는 함수 (90일 + 6개월 데이터)
  const fetchPriceData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // 90일 데이터 가져오기
      const ninetyDaysResponse = await axios.get('http://localhost:8087/web/api/aluminum-price/3months');
      const ninetyDaysData = ninetyDaysResponse.data;

      // 6개월 데이터 가져오기
      const sixMonthsResponse = await axios.get('http://localhost:8087/web/api/aluminum-price/6months');
      const sixMonthsData = sixMonthsResponse.data;

      // 현재 가격 가져오기
      const currentPriceResponse = await axios.get('http://localhost:8087/web/api/aluminum-price/current');
      const currentPriceData = currentPriceResponse.data;

      // 90일 데이터 변환 (차트에 맞는 형태로)
      const formattedData = ninetyDaysData
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .map(item => ({
          date: item.date,
          price: item.alPrice,
          displayDate: formatDisplayDate(item.date)
        }));

      // 6개월 월별 평균 데이터 처리
      const monthlyAverageData = processMonthlyData(sixMonthsData);

      setPriceData(formattedData);
      setMonthlyData(monthlyAverageData);
      setCurrentPrice(currentPriceData.alPrice);

      // 전일 대비 변화율 계산
      if (formattedData.length > 1) {
        const todayPrice = formattedData[formattedData.length - 1].price;
        const yesterdayPrice = formattedData[formattedData.length - 2].price;
        const change = ((todayPrice - yesterdayPrice) / yesterdayPrice * 100);
        setPriceChange(change);
      }

    } catch (err) {
      console.error('데이터 가져오기 실패:', err);
      setError('데이터를 불러오는데 실패했습니다. 네트워크 연결을 확인해주세요.');
      
      // 에러 발생 시 샘플 데이터로 대체
      const sampleData = generateSampleData();
      const sampleMonthlyData = generateSampleMonthlyData();
      setPriceData(sampleData);
      setMonthlyData(sampleMonthlyData);
      setCurrentPrice(sampleData[sampleData.length - 1].price);
    } finally {
      setIsLoading(false);
    }
  };

  // 날짜 표시 형식 변환
  const formatDisplayDate = (dateString) => {
    const date = new Date(dateString);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  // 샘플 데이터 생성 함수 (90일)
  const generateSampleData = () => {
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

  // 샘플 월별 데이터 생성 함수 추가
  const generateSampleMonthlyData = () => {
    const today = new Date();
    const data = [];
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(today);
      date.setMonth(date.getMonth() - i);
      
      const basePrice = 2450;
      const variation = (Math.random() - 0.5) * 150;
      const averagePrice = Math.round((basePrice + variation) * 100) / 100;
      
      data.push({
        month: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        displayMonth: `${date.getFullYear()}년 ${date.getMonth() + 1}월`,
        averagePrice: averagePrice
      });
    }
    
    return data;
  };

  // Y축 범위 계산 함수
  const calculateYAxisDomain = (data) => {
    if (!data || data.length === 0) return ['auto', 'auto'];
    
    const prices = data.map(item => item.price || item.averagePrice);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    
    const range = maxPrice - minPrice;
    const padding = range * 0.05;
    
    return [
      Math.max(0, Math.floor(minPrice - padding)),
      Math.ceil(maxPrice + padding)
    ];
  };

  // 가격 데이터 가져오기
  useEffect(() => {
    if (isLoggedIn) {
      fetchPriceData();
      
      // 5분마다 데이터 자동 새로고침
      const interval = setInterval(fetchPriceData, 5 * 60 * 1000);
      
      return () => clearInterval(interval);
    }
  }, [isLoggedIn]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // 데이터 새로고침 버튼
  const handleRefresh = async () => {
    try {
      const response = await axios.get("http://localhost:8000/getPrice");
      console.log("가격 데이터 요청 성공:", response.data);

      // 요청 성공 이후에만 fetch 실행
      fetchPriceData();
    } catch (error) {
      console.error("가격 데이터 요청 실패:", error);
    }
  };

  // 로딩 중 표시
  if (loading) {
    return (
      <div className="price-container">
        <div className="price-content">
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <div style={{ fontSize: '24px', marginBottom: '20px' }}>🔄</div>
            <p>사용자 정보를 확인하고 있습니다...</p>
          </div>
        </div>
      </div>
    );
  }

  // 인증 오류가 있고 로그인되지 않은 경우
  if (authError && !isLoggedIn) {
    return (
      <div className="price-container">
        <div className="price-content">
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>⚠️</div>
            <h2 style={{ marginBottom: '20px', color: '#f44336' }}>인증 오류</h2>
            <p style={{ marginBottom: '30px', color: '#666' }}>{authError}</p>
            <button
              className="price-refresh-btn"
              onClick={() => window.location.href = '/login'}
            >
              로그인 페이지로 이동
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 로그인되지 않은 경우
  if (!isLoggedIn) {
    return (
      <div className="price-container">
        <div className="price-content">
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>🔐</div>
            <h2 style={{ marginBottom: '20px' }}>로그인이 필요합니다</h2>
            <p style={{ marginBottom: '30px', color: '#666' }}>
              가격 정보를 보려면 로그인이 필요합니다.
            </p>
            <button
              className="price-refresh-btn"
              onClick={() => window.location.href = '/login'}
            >
              로그인 페이지로 이동
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="price-container">
        <div className="price-content">
          <div className="price-loading">
            <div className="price-loading-title"></div>
            <div className="price-cards-grid">
              {[1, 2, 3].map(i => (
                <div key={i} className="price-loading-card">
                  <div className="price-loading-text"></div>
                  <div className="price-loading-value"></div>
                </div>
              ))}
            </div>
            <div className="price-loading-chart">
              <div className="price-loading-chart-content"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="price-container">
      <div className="price-content">
        {/* 헤더 */}
        <div className="price-header">
          <div className="price-header-content">
            <h1 className="price-title">
              AI 기반 알루미늄 합금 열처리 - 원자재 가격 모니터링
            </h1>
            <div className="price-header-bottom">
              <p className="price-subtitle">
                실시간 알루미늄 가격 정보 및 시장 동향 분석
              </p>
              <button
                onClick={handleRefresh}
                className={`price-refresh-btn ${isLoading ? 'price-refresh-btn-loading' : ''}`}
                disabled={isLoading}
                aria-label="데이터 새로고침"
              >
                <div className="price-refresh-btn-content">
                  <RefreshCw className={`price-refresh-icon ${isLoading ? 'price-refresh-icon-spinning' : ''}`} />
                  <span className="price-refresh-text">
                    {isLoading ? '새로고침 중...' : '데이터 새로고침'}
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="price-error">
            <div className="price-error-content">
              <div className="price-error-icon">⚠️</div>
              <div className="price-error-message">{error}</div>
            </div>
          </div>
        )}

        {/* 주요 지표 카드 */}
        <div className="price-cards-grid">
          {/* 현재 가격 */}
          <div className="price-card price-card-blue">
            <div className="price-card-content">
              <div>
                <p className="price-card-label">현재 알루미늄 가격</p>
                <p className="price-card-value">
                  {formatPrice(currentPrice)} <span className="price-card-unit">/톤</span>
                </p>
              </div>
              <div className="price-card-icon price-card-icon-blue">
                <DollarSign className="price-icon" />
              </div>
            </div>
          </div>

          {/* 전일 대비 변화 */}
          <div className="price-card price-card-green">
            <div className="price-card-content">
              <div>
                <p className="price-card-label">전일 대비 변화</p>
                <div className="price-card-change">
                  <p className={`price-card-value ${priceChange >= 0 ? 'price-text-green' : 'price-text-red'}`}>
                    {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
                  </p>
                  {priceChange >= 0 ? 
                    <TrendingUp className="price-trend-icon price-text-green" /> : 
                    <TrendingDown className="price-trend-icon price-text-red" />
                  }
                </div>
              </div>
              <div className={`price-card-icon ${priceChange >= 0 ? 'price-card-icon-green' : 'price-card-icon-red'}`}>
                {priceChange >= 0 ? 
                  <TrendingUp className="price-icon" /> :
                  <TrendingDown className="price-icon" />
                }
              </div>
            </div>
          </div>

          {/* 마지막 업데이트 */}
          <div className="price-card price-card-purple">
            <div className="price-card-content">
              <div>
                <p className="price-card-label">마지막 업데이트</p>
                <p className="price-card-value">
                  {formatDate(new Date().toISOString().split('T')[0])}
                </p>
              </div>
              <div className="price-card-icon price-card-icon-purple">
                <Calendar className="price-icon" />
              </div>
            </div>
          </div>
        </div>

        {/* 차트 섹션 */}
        <div className="price-charts-grid">
          {/* 가격 추이 라인 차트 (90일) */}
          <div className="price-chart-container">
            <h3 className="price-chart-title">90일 가격 추이</h3>
            <div className="price-chart-wrapper">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={priceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="displayDate" 
                    stroke="#666"
                    fontSize={12}
                    interval="preserveStartEnd"
                  />
                  <YAxis 
                    stroke="#666"
                    fontSize={12}
                    tickFormatter={(value) => `$${value}`}
                    domain={calculateYAxisDomain(priceData)}
                  />
                  <Tooltip 
                    formatter={(value) => [formatPrice(value), '가격']}
                    labelFormatter={(label) => `날짜: ${label}`}
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 6개월 월별 평균 바 차트 */}
          <div className="price-chart-container">
            <h3 className="price-chart-title">최근 6개월 월별 평균 가격</h3>
            <div className="price-chart-wrapper">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="displayMonth" 
                    stroke="#666"
                    fontSize={12}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis 
                    stroke="#666"
                    fontSize={12}
                    tickFormatter={(value) => `$${value}`}
                    domain={[0, 'auto']}
                  />
                  <Tooltip 
                    formatter={(value) => [formatPrice(value), '월평균 가격']}
                    labelFormatter={(label) => `${label}`}
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px'
                    }}
                  />
                  <Bar 
                    dataKey="averagePrice" 
                    fill="#8b5cf6"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* 가격 테이블 */}
        <div className="price-table-container">
          <div className="price-table-header">
            <h3 className="price-table-title">상세 가격 내역</h3>
          </div>
          <div className="price-table-wrapper">
            <table className="price-table">
              <thead className="price-table-head">
                <tr>
                  <th className="price-table-th">날짜</th>
                  <th className="price-table-th">가격 (USD/톤)</th>
                  <th className="price-table-th">전일 대비</th>
                  <th className="price-table-th">변화율</th>
                </tr>
              </thead>
              <tbody className="price-table-body">
                {priceData.slice(-10).reverse().map((item, index) => {
                  const prevPrice = priceData[priceData.length - 10 + (9 - index) - 1]?.price || item.price;
                  const change = item.price - prevPrice;
                  const changePercent = prevPrice > 0 ? (change / prevPrice * 100) : 0;
                  
                  return (
                    <tr key={item.date} className={`price-table-row ${index === 0 ? 'price-table-row-current' : ''}`}>
                      <td className="price-table-td">
                        {formatDate(item.date)}
                      </td>
                      <td className="price-table-td price-table-td-price">
                        {formatPrice(item.price)}
                      </td>
                      <td className="price-table-td">
                        <span className={change >= 0 ? 'price-text-green' : 'price-text-red'}>
                          {change >= 0 ? '+' : ''}{formatPrice(Math.abs(change))}
                        </span>
                      </td>
                      <td className="price-table-td">
                        <div className="price-table-change">
                          <span className={change >= 0 ? 'price-text-green' : 'price-text-red'}>
                            {change >= 0 ? '+' : ''}{changePercent.toFixed(2)}%
                          </span>
                          {Math.abs(changePercent) > 0 && (
                            change >= 0 ? 
                              <TrendingUp className="price-table-trend-icon price-text-green" /> : 
                              <TrendingDown className="price-table-trend-icon price-text-red" />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 데이터 출처 및 정보 */}
        <div className="price-info-container">
          <div className="price-info-content">
            <div className="price-info-icon">
              <Info className="price-icon" />
            </div>
            <div className="price-info-text">
              <h4 className="price-info-title">데이터 출처 및 면책사항</h4>
              <div className="price-info-list">
                <p>
                  • <strong>주요 출처:</strong> 
                  <a 
                    href="https://www.nonferrous.or.kr/stats/?act=sub3" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="price-info-link"
                  >
                    한국비철금속협회 통계정보
                    <ExternalLink className="price-info-link-icon" />
                  </a>
                </p>
                <p>• <strong>보조 출처:</strong> LME (London Metal Exchange), Trading Economics</p>
                <p>• <strong>업데이트 주기:</strong> 매일 오전 9시 (공휴일, 주말 제외)</p>
                <p>• <strong>통화 단위:</strong> 미국 달러 (USD) per 메트릭톤</p>
                <p className="price-info-warning">
                  ⚠️ 본 정보는 참고용이며, 실제 거래 시에는 공식 거래소 가격을 확인하시기 바랍니다.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 푸터 */}
        <div className="price-footer">
          <p>마지막 업데이트: {new Date().toLocaleString('ko-KR')}</p>
        </div>
      </div>
    </div>
  );
};

export default Price;