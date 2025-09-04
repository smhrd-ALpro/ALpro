import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import '../Laboratory_style/Laboratory.css';
import ExperimentGuide from './ExperimentGuide';
import AnalysisResult from './AnalysisResult';
import { NanumGothicBase64 } from '../fonts/NanumGothic';
import PDFGenerator from './PDFGenerator';
import { Download, Bookmark } from 'lucide-react';
import "../Laboratory_style/Modal.css";
import LoginRequiredMessage from './LoginRequiredMessage';

// API 기본 URL 설정
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8087/web';
const API_TIMEOUT = 15000; // 15초

// axios 인스턴스 생성
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  },
  validateStatus: function (status) {
    return status >= 200 && status < 500; // 200-499 상태 코드를 모두 성공으로 처리
  }
});

// 전역 axios 설정
axios.defaults.validateStatus = function (status) {
  return status >= 200 && status < 500;
};

// 에러 핸들러 개선 - 403 에러와 관련된 모든 콘솔 출력 차단
const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;
const originalConsoleLog = console.log;

console.error = function (...args) {
  // 403 관련 에러 메시지 필터링 (더 포괄적으로)
  const errorMessage = args[0] && typeof args[0] === 'string' ? args[0].toLowerCase() : '';
  
  if (errorMessage.includes('403') || 
      errorMessage.includes('forbidden') ||
      errorMessage.includes('access denied') ||
      errorMessage.includes('unauthorized') ||
      args.some(arg => {
        const str = String(arg).toLowerCase();
        return str.includes('403') || str.includes('forbidden') || str.includes('xhr.js') || str.includes('dispatchxhrrequest');
      })) {
    return; // 403 관련 에러는 콘솔에 출력하지 않음
  }
  
  // axios 관련 에러 스택 트레이스 필터링
  if (args[0] && typeof args[0] === 'string' && (
    args[0].includes('dispatchXhrRequest') ||
    args[0].includes('xhr.js') ||
    args[0].includes('dispatchRequest') ||
    args[0].includes('Axios.js')
  )) {
    return;
  }
};

console.warn = function (...args) {
  // 403 관련 경고 메시지 필터링
  const warnMessage = args[0] && typeof args[0] === 'string' ? args[0].toLowerCase() : '';
  
  if (warnMessage.includes('403') || 
      warnMessage.includes('forbidden') ||
      args.some(arg => {
        const str = String(arg).toLowerCase();
        return str.includes('403') || str.includes('forbidden');
      })) {
    return;
  }
};

console.log = function (...args) {
  // 403 관련 로그 메시지 필터링
  const logMessage = args[0] && typeof args[0] === 'string' ? args[0].toLowerCase() : '';
  
  if (logMessage.includes('403') || 
      logMessage.includes('forbidden') ||
      args.some(arg => {
        const str = String(arg).toLowerCase();
        return str.includes('403') || str.includes('forbidden');
      })) {
    return;
  }
};

// 요청 인터셉터 개선
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jwt_token') || sessionStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    // 요청 에러도 403 관련은 콘솔에 출력하지 않음
    if (error.response && error.response.status === 403) {
      return Promise.reject(error);
    }
    return Promise.reject(error);
  }
);

// 응답 인터셉터 개선
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 403 에러는 콘솔에 출력하지 않고 조용히 처리
    if (error.response && error.response.status === 403) {
      return Promise.reject(error);
    }
    
    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new Error('서버 응답 시간이 초과되었습니다. 다시 시도해주세요.'));
    }
    return Promise.reject(error);
  }
);

// 전역 에러 핸들러 추가
window.addEventListener('error', function(event) {
  if (event.error && event.error.message && 
      (event.error.message.includes('403') || event.error.message.includes('Forbidden'))) {
    event.preventDefault();
    return false;
  }
});

window.addEventListener('unhandledrejection', function(event) {
  if (event.reason && event.reason.message && 
      (event.reason.message.includes('403') || event.reason.message.includes('Forbidden'))) {
    event.preventDefault();
    return false;
  }
});

const Laboratory = () => {

  const [isModalOpen, setIsModalOpen] = useState(false);

  // 사용자 정보 상태
  const [userInfo, setUserInfo] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const [tableData, setTableData] = useState([]);

  const [inputValues, setInputValues] = useState({
    ultimateTensileStrength: '',
    yieldStrength: '',
    hardness: '',
    elongation: ''
  });

  const [showAnalysis, setShowAnalysis] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);

  const [compositionData, setCompositionData] = useState([]);

  const [treatmentData, setTreatmentData] = useState([]);

  const [serverStatus, setServerStatus] = useState('checking'); // 'checking', 'online', 'offline'
  const [connectionTest, setConnectionTest] = useState(null);

  const [showGuide, setShowGuide] = useState(false);

  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const [isBookmarked, setIsBookmarked] = useState(false);

  const chartsContainerRef = useRef(null);

  const handlePayment = (type) => {
    const IMP = window.IMP;
    if (!IMP) return alert("아임포트 로딩 실패");

    // 고객사 식별코드 설정
    IMP.init("imp74573306"); // 너의 imp 키

    const paymentData = {
      pg: "html5_inicis.INIpayTest", // KG이니시스 테스트용 MID
      pay_method: "vbank",
      merchant_uid: `mid_${Date.now()}`, // 고유 주문번호
      name: `${type} 결제`, // 결제 상품명
      amount: type === "라이센스" ? 3000000 : 1000000,
      buyer_email: userInfo?.email || "test@example.com",
      buyer_name: userInfo?.user_name || "사용자",
      buyer_tel: "01012345678",
      buyer_addr: "서울시 강남구",
      buyer_postcode: "123-456"
      // ❗ pay_method 생략하면 사용자가 카드/계좌이체/무통장 모두 선택 가능
    };

    console.log("📦 IMP.request_pay 호출 직전 데이터:", paymentData);

    IMP.request_pay(paymentData, async (rsp) => {
      console.log("📥 IMP 응답:", rsp);

      if (rsp.success) {
        try {
          await axios.post(`${API_BASE_URL}/payment/complete`, {
            userId: userInfo.user_id,
            status: "결제완료"
          });

          alert("결제 완료!");
        } catch (e) {
          console.error("저장 실패:", e);
          alert("결제 정보 저장 중 오류 발생");
        }

        setIsModalOpen(false);
      } else {
            alert(`결제 실패: ${rsp.error_msg}`);
          }
    });
  };

  // Add initial data for tableData
  useEffect(() => {
    // 초기 데이터 제거 - 실제 데이터로 대체될 예정
    setTableData([]);
    setCompositionData([]);
    setTreatmentData([]);
  }, []);

  // 컴포넌트 마운트 시 사용자 정보 확인
  useEffect(() => {
    checkUserAuth();
  }, []);

  // 1. 토큰 가져오기 함수 수정
  const getAuthToken = () => {
    const jwtToken = localStorage.getItem('jwt_token');
    const sessionToken = sessionStorage.getItem('authToken');
    const localToken = localStorage.getItem('authToken');
    return jwtToken || sessionToken || localToken;
  };

  // 2. 사용자 ID 가져오기 함수 수정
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
        return null;
      }
    }
    return userIdFromStorage || sessionUserId || localUserId;
  };

  // 3. 사용자 타입 가져오기 함수 추가
  const getUserType = () => {
    const userTypeStr = localStorage.getItem('user_type');
    const userStr = localStorage.getItem('user');

    if (userTypeStr) {
      return userTypeStr;
    }

    if (userStr) {
      try {
        const userObj = JSON.parse(userStr);
        return userObj.user_type || userObj.userType;
      } catch (error) {
        return null;
      }
    }
    return null;
  };

  // 4. 사용자 정보 가져오기 함수 추가
  const getUserInfo = () => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (error) {
        return null;
      }
    }
    return null;
  };

  // 5. 인증 데이터 제거 함수 수정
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

  // 6. 사용자 인증 상태 확인 함수 수정 (403 에러 조용히 처리)
  const checkUserAuth = async () => {
    try {
      setLoading(true);
      setAuthError('');

      const token = getAuthToken();
      const userId = getUserId();
      const userType = getUserType();
      const storedUserInfo = getUserInfo();

      if (!token || !userId) {
        setIsLoggedIn(false);
        setLoading(false);
        return;
      }

      if (storedUserInfo) {
        setUserInfo({
          ...storedUserInfo,
          user_type: userType || storedUserInfo.user_type,
          userType: userType || storedUserInfo.userType
        });
        setIsLoggedIn(true);
        setLoading(false);
        return;
      }

      const response = await api.get('/user/info', {
        params: {
          user_id: userId
        },
        timeout: 10000
      });

      let userData = null;
      if (response.data) {
        if (response.data.user_id || response.data.userId) {
          userData = response.data;
        } else if (Array.isArray(response.data) && response.data.length > 0) {
          userData = response.data[0];
        } else if (response.data.data) {
          userData = response.data.data;
        } else if (response.data.success && response.data.user) {
          userData = response.data.user;
        }
      }

      if (userData && (userData.user_id || userData.userId)) {
        setUserInfo({
          ...userData,
          user_type: userType || userData.user_type,
          userType: userType || userData.userType
        });
        setIsLoggedIn(true);
      } else {
        setUserInfo({
          user_id: userId,
          userId: userId,
          user_name: `User_${userId}`,
          user_type: userType,
          userType: userType
        });
        setIsLoggedIn(true);
      }

    } catch (error) {
      let errorMessage = '인증 확인 중 오류가 발생했습니다.';

      if (error.response) {
        if (error.response.status === 401) {
          errorMessage = '인증이 만료되었습니다. 다시 로그인해주세요.';
          clearAuthData();
          setIsLoggedIn(false);
        } else if (error.response.status === 403) {
          // 403 에러는 조용히 처리 - 에러 메시지 설정하지 않음
          const token = getAuthToken();
          const userId = getUserId();
          const userType = getUserType();
          if (token && userId) {
            setUserInfo({
              user_id: userId,
              userId: userId,
              user_name: `User_${userId}`,
              user_type: userType,
              userType: userType
            });
            setIsLoggedIn(true);
            setAuthError('');
            setLoading(false);
            return;
          }
          setIsLoggedIn(false);
        } else if (error.response.status === 404) {
          errorMessage = '사용자 정보를 찾을 수 없습니다.';
          const token = getAuthToken();
          const userId = getUserId();
          const userType = getUserType();
          if (token && userId) {
            setUserInfo({
              user_id: userId,
              userId: userId,
              user_name: `User_${userId}`,
              user_type: userType,
              userType: userType
            });
            setIsLoggedIn(true);
            setAuthError('');
            setLoading(false);
            return;
          }
        } else if (error.response.status >= 500) {
          errorMessage = '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
          const token = getAuthToken();
          const userId = getUserId();
          const userType = getUserType();
          if (token && userId) {
            setUserInfo({
              user_id: userId,
              userId: userId,
              user_name: `User_${userId}`,
              user_type: userType,
              userType: userType
            });
            setIsLoggedIn(true);
            setAuthError('');
            setLoading(false);
            return;
          }
        }
      } else if (error.request) {
        errorMessage = '서버에 연결할 수 없습니다. 네트워크 연결을 확인해주세요.';

        const token = getAuthToken();
        const userId = getUserId();
        const userType = getUserType();
        if (token && userId) {
          setUserInfo({
            user_id: userId,
            userId: userId,
            user_name: `User_${userId}`,
            user_type: userType,
            userType: userType
          });
          setIsLoggedIn(true);
          setAuthError('네트워크 연결이 불안정합니다. 일부 기능이 제한될 수 있습니다.');
          setLoading(false);
          return;
        }
      }

      // 403 에러가 아닌 경우만 에러 메시지 설정
      if (!error.response || error.response.status !== 403) {
        setAuthError(errorMessage);
      }
      setIsLoggedIn(false);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setInputValues(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAnalysis = async () => { // 분석시작
    if (!isLoggedIn) {
      alert('로그인이 필요한 서비스입니다.');
      return;
    }

    try {
      const paymentRes = await axios.get(`${API_BASE_URL}/payment/check`, {
        params: { userId: userInfo.user_id }
      });

      if (paymentRes.data !== 1) {
        setIsModalOpen(true); // ❗ 결제 안 했으면 모달 띄우고 리턴
        return;
      }
    } catch (err) {
        console.error("❌ 결제 상태 확인 실패:", err);
        alert("결제 상태를 확인할 수 없습니다. 다시 시도해주세요.");
        return;
    }

    setIsAnalyzing(true);
    setShowAnalysis(false);
    setProgressStep(0);

    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('인증 토큰이 없습니다.');
      }

      // Step 1: 입력 확인
      setProgressStep(1);
      await new Promise(resolve => setTimeout(resolve, 500));

      // Step 2: 데이터 전달
      setProgressStep(2);
      await new Promise(resolve => setTimeout(resolve, 500));

      // Step 3: AI 분석(예측)
      setProgressStep(3);
      await new Promise(resolve => setTimeout(resolve, 500));

      // 토큰이 있으면 바로 분석 진행
      const analysisData = {
        userId: userInfo.user_id || userInfo.userId, // userId로 key를 맞춤
        user_type: userInfo.user_type || userInfo.userType || 'user',
        ultimateTensileStrength: parseFloat(inputValues.ultimateTensileStrength),
        yieldStrength: parseFloat(inputValues.yieldStrength),
        hardness: parseFloat(inputValues.hardness),
        elongation: parseFloat(inputValues.elongation),
        analysisDate: new Date().toISOString()
      };

      // 실제 분석 API 호출
      const analysisResponse = await axios.post(`${API_BASE_URL}/fastapi/strength`, analysisData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        validateStatus: function (status) {
          return status >= 200 && status < 500;
        }
      });

      if (!analysisResponse.data) {
        throw new Error('분석 결과가 없습니다.');
      }

      const result = analysisResponse.data;

      setAnalysisResult({
        predictionIdx: result.strengthIdx,
        status: '완료',
        confidence: result.r2_score
      });

      // 분석 결과 설정 후 북마크 상태 확인
      setTimeout(() => {
        checkBookmarkStatus();
      }, 1000);

      const compositionData = [
        { name: 'Al', value: result.al, color: getColorForElement('Al') },
        { name: 'Cu', value: result.cu, color: getColorForElement('Cu') },
        { name: 'Si', value: result.si, color: getColorForElement('Si') },
        { name: 'Fe', value: result.fe, color: getColorForElement('Fe') },
        { name: 'Mn', value: result.mn, color: getColorForElement('Mn') },
        { name: 'Mg', value: result.mg, color: getColorForElement('Mg') },
        { name: 'Sc', value: result.sc || 0, color: getColorForElement('Sc') },
        { name: 'Zr', value: result.zr || 0, color: getColorForElement('Zr') }
      ].filter(item => item.value > 0);

      setCompositionData(compositionData);

      const treatmentData = [
        {
          name: '용체화1차',
          melt1: result.firstTemperature,
          melt2: result.firstTime,
          aging: result.agingTemperature,
          agingTime: result.firstTime
        },
        {
          name: '용체화2차',
          melt1: result.secondTemperature,
          melt2: result.secondTime,
          aging: result.agingTime,
          agingTime: result.secondTime
        },
        {
          name: '시효경화처리',
          melt1: result.agingTemperature,
          melt2: result.agingTime,
          aging: result.agingTemperature,
          agingTime: result.agingTime
        }
      ];

      setTreatmentData(treatmentData);

      const tableData = [{
        id: 1,
        composition: `Al-${result.cu.toFixed(1)}Cu-${result.mg.toFixed(1)}Mg-${result.si.toFixed(1)}Si`,
        casting: `${result.firstTemperature}°C/${result.firstTime.toFixed(1)}h`,
        solution1: `${result.secondTemperature}°C/${result.secondTime.toFixed(1)}h`,
        solution2: `${result.secondTemperature}°C/${result.secondTime.toFixed(1)}h`,
        aging: `${result.agingTemperature}°C/${result.agingTime}h`
      }];

      setTableData(tableData);

      // 결과가 준비된 뒤에만 4단계와 결과 화면으로 넘어감
      setProgressStep(4);
      setIsAnalyzing(false);
      setShowAnalysis(true);
      setShowGuide(false);

    } catch (error) {
      setIsAnalyzing(false);
      setProgressStep(0);
      let errorMessage = '분석 요청 중 오류가 발생했습니다. 다시 시도해주세요.';

      if (error.response) {
        if (error.response.status === 401) {
          errorMessage = '인증이 만료되었습니다. 다시 로그인해주세요.';
          clearAuthData();
          window.location.href = '/login';
        } else if (error.response.status === 403) {
          errorMessage = '분석 요청 중 오류가 발생했습니다. 다시 시도해주세요.';
        } else if (error.response.status === 404) {
          errorMessage = '입력하신 기계적 특성에 해당하는 실험 데이터를 찾을 수 없습니다.';
        } else if (error.response.status === 500) {
          errorMessage = '서버 내부 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
        }
      } else if (error.request) {
        if (error.message.includes('timeout')) {
          errorMessage = '서버 응답 시간이 초과되었습니다. 다시 시도해주세요.';
        } else {
          errorMessage = '서버에 연결할 수 없습니다. 네트워크 연결을 확인해주세요.';
        }
      } else if (error.message === '인증 토큰이 없습니다.') {
        errorMessage = '로그인이 필요합니다. 다시 로그인해주세요.';
        clearAuthData();
        window.location.href = '/login';
      }

      alert(errorMessage);
    }
  };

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

  const handleReset = () => {
    setShowAnalysis(false);
    setIsAnalyzing(false);
    setProgressStep(0);
    setAnalysisResult(null);
    setIsBookmarked(false);
    setInputValues({
      ultimateTensileStrength: '',
      yieldStrength: '',
      hardness: '',
      elongation: ''
    });
  };

  const exportToPDF = async () => {
    if (!showAnalysis) {
      alert('먼저 "분석 시작" 버튼을 클릭하여 분석을 완료해주세요!');
      return;
    }

    if (!isLoggedIn) {
      alert('로그인이 필요한 서비스입니다.');
      return;
    }

    try {
      setIsGeneratingPDF(true);
      
      await PDFGenerator.generatePDF({
        userInfo,
        inputValues,
        analysisResult,
        tableData,
        compositionData,
        treatmentData,
        chartsContainerRef
      });
    } catch (error) {
      alert(error.message);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleRetryAuth = () => {
    setAuthError('');
    checkUserAuth();
  };

  const handleLogout = () => {
    clearAuthData();
    setUserInfo(null);
    setIsLoggedIn(false);
    window.location.href = '/login';
  };

  // 북마크 상태 확인 함수 추가
  const checkBookmarkStatus = async () => {
    if (!isLoggedIn || !analysisResult || !analysisResult.predictionIdx) {
      setIsBookmarked(false);
      return;
    }
    
    try {
      const token = getAuthToken();
      const userId = userInfo.user_id || userInfo.userId;
      
      const response = await axios.post(`${API_BASE_URL}/record/getBookmarkStatus`, {
        user_id: userId,
        strength_idx: analysisResult.predictionIdx
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        timeout: 5000
      });
      
      setIsBookmarked(response.data === 1);
    } catch (error) {
      console.error('북마크 상태 확인 실패:', error);
      setIsBookmarked(false);
    }
  };

  // 분석 결과가 설정될 때 북마크 상태 확인
  useEffect(() => {
    if (analysisResult && analysisResult.predictionIdx) {
      checkBookmarkStatus();
    }
  }, [analysisResult]);

  const toggleBookmark = async () => {
    if (!isLoggedIn) {
      alert('로그인이 필요한 서비스입니다.');
      return;
    }

    if (!analysisResult || !analysisResult.predictionIdx) {
      alert('먼저 분석을 완료해주세요.');
      return;
    }

    try {
      const token = getAuthToken();
      const userId = userInfo.user_id || userInfo.userId;
      
      const response = await axios.post(`${API_BASE_URL}/record/bookmark`, {
        user_id: userId,
        strength_idx: analysisResult.predictionIdx
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      // 서버 응답에 따라 북마크 상태 업데이트
      if (response.data.includes('추가됨')) {
        setIsBookmarked(true);
        alert('북마크가 추가되었습니다.');
      } else if (response.data.includes('해제됨')) {
        setIsBookmarked(false);
        alert('북마크가 해제되었습니다.');
      }
    } catch (error) {
      console.error('북마크 토글 실패:', error);
      alert('북마크 저장 중 오류가 발생했습니다.');
    }
  };

  // 로그인 필요 메시지 컴포넌트
  const LoginRequiredMessage = () => (
    <div className="login-required-panel">
      <div className="login-required-emoji-wrapper">
        <span role="img" aria-label="lock" className="login-required-emoji">🔐</span>
      </div>
      <h2 className="login-required-main-title">로그인이 필요합니다</h2>
      <p className="login-required-sub-message">가격 정보를 보려면 로그인이 필요합니다.</p>
      <button
        className="login-required-button"
        onClick={() => window.location.href = '/login'}
      >
        로그인 페이지로 이동
      </button>
    </div>
  );

  // 로딩 중 표시
  if (loading) {
    return (
      <div className="laboratory-container">
        <div className="main-panel">
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <div style={{ fontSize: '24px', marginBottom: '20px' }}>🔄</div>
            <p>사용자 정보를 확인하고 있습니다...</p>
            <p style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
              토큰: {getAuthToken() ? '있음' : '없음'},
              사용자ID: {getUserId() || '없음'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 인증 오류가 있고 로그인되지 않은 경우만 오류 표시
  if (authError && !isLoggedIn) {
    return (
      <div className="laboratory-container">
        <div className="main-panel">
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>⚠️</div>
            <h2 style={{ marginBottom: '20px', color: '#f44336' }}>인증 오류</h2>
            <p style={{ marginBottom: '30px', color: '#666' }}>
              {authError}
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                className="analyze-btn"
                onClick={handleRetryAuth}
              >
                다시 시도
              </button>
              <button
                className="export-btn"
                onClick={() => window.location.href = '/login'}
              >
                로그인 페이지로 이동
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 로그인되지 않은 경우
  if (!isLoggedIn) {
    return (
      <div className="laboratory-container">
        <LoginRequiredMessage />
      </div>
    );
  }

  return (
    <div className="laboratory-container">
        {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>🔒 분석 서비스 이용 안내</h2>
            <p>해당 서비스는 유료로 제공됩니다. 아래에서 결제 방식을 선택해주세요.</p>
            <div className="payment-buttons">
              <button className="license-btn" onClick={() => handlePayment("라이센스")}>라이센스 결제 (₩3,000,000)</button>
              <button className="once-btn" onClick={() => handlePayment("1회")}>1회 결제 (₩1,000,000)</button>
            </div>
            <button className="close-btn" onClick={() => setIsModalOpen(false)}>❌ 닫기</button>
          </div>
        </div>
      )}
      <div className="main-panel">
        {/* 네트워크 오류 경고 메시지 */}
        {authError && isLoggedIn && (
          <div style={{
            backgroundColor: '#fff3cd',
            color: '#856404',
            padding: '10px',
            borderRadius: '5px',
            marginBottom: '20px',
            border: '1px solid #ffeaa7'
          }}>
            ⚠️ {authError}
          </div>
        )}

        <div className="title-section" style={{ 
          position: 'relative',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: '20px',
          padding: '0 20px'
        }}>
          <h1 className="main-title" style={{ margin: 0 }}>
            알루미늄 합금 분석 시스템
          </h1>
          <div style={{
            position: 'absolute',
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            alignItems: 'flex-end',
            marginTop: '20px'
          }}>
            {showAnalysis && (
              <>
                <button
                  className="export-btn"
                  onClick={exportToPDF}
                  disabled={isGeneratingPDF}
                  style={{
                    padding: '6px 12px',
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  {isGeneratingPDF ? (
                    <>
                      <div className="pdf-loading-spinner"></div>
                      PDF 생성 중...
                    </>
                  ) : (
                    <>
                      <Download size={16} />
                      PDF 출력
                    </>
                  )}
                </button>
                <button
                  className="export-btn"
                  onClick={toggleBookmark}
                  style={{
                    padding: '6px 12px',
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: isBookmarked ? '#FFD700' : '#f0f0f0',
                    color: isBookmarked ? '#000' : '#666',
                    border: isBookmarked ? '2px solid #FFA500' : '1px solid #ddd'
                  }}
                  title={isBookmarked ? '북마크 해제' : '북마크 추가'}
                >
                  <Bookmark size={16} fill={isBookmarked ? '#FFA500' : 'none'} />
                  {isBookmarked ? '북마크됨' : '북마크'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* 실험 안내 토글 버튼 */}
        {!showAnalysis && (
          <div className="guide-toggle-container">
            <button 
              className="guide-toggle-btn"
              onClick={() => setShowGuide(!showGuide)}
            >
              {showGuide ? '실험 안내 닫기' : '실험 안내 열기'} 
              <span className="toggle-icon">{showGuide ? '▼' : '▶'}</span>
            </button>
          </div>
        )}

        {/* 실험 안내 섹션 */}
        <div className={`guide-wrapper ${showGuide ? 'show' : 'hide'}`}>
          {showGuide && <ExperimentGuide />}
        </div>

        {isAnalyzing && (
          <div className="retool-progress-card">
            <div className="retool-spinner"></div>
            <h3 style={{marginBottom: 10, fontWeight: 700, color: "#2563eb", fontSize: 22}}>
              AL합금 분석 진행중
            </h3>
            <div style={{color: '#64748b', fontSize: 14, marginBottom: 18, textAlign: 'center'}}>
              분석에는 약 5분 정도 소요될 수 있습니다. 잠시만 기다려 주세요.
            </div>
            <div className="retool-steps">
              {['입력 확인', '데이터 전달', 'AI 분석(예측)', '결과 생성/출력'].map((label, idx) => (
                <div
                  key={idx}
                  className={`retool-step${progressStep >= idx + 2 ? ' active' : ''}`}
                >
                  <div className="retool-step-circle">{idx + 1}</div>
                  <div className="retool-step-label">{label}</div>
                </div>
              ))}
            </div>
            <div className="retool-progress-bar-bg">
              <div
                className="retool-progress-bar-fill"
                style={{ width: `${(progressStep / 5) * 100}%` }}
              ></div>
            </div>
            <div style={{textAlign: "center", color: "#64748b", fontSize: 15, marginTop: 8}}>
              {userInfo?.user_name || userInfo?.user_id || userInfo?.userId}님의 합금 성분 및 품질을 분석하고 있습니다...
            </div>
          </div>
        )}

        {showAnalysis && (
          <AnalysisResult
            userInfo={userInfo}
            inputValues={inputValues}
            analysisResult={analysisResult}
            tableData={tableData}
            compositionData={compositionData}
            treatmentData={treatmentData}
            onExportPDF={exportToPDF}
            onReset={handleReset}
            chartsContainerRef={chartsContainerRef}
          />
        )}
      </div>

      <div className="input-panel">
        <h3 className="section-title">기계적 성질 입력</h3>
        <div className="input-grid">
          {[
            { label: '인장강도 (MPa)', field: 'ultimateTensileStrength' },
            { label: '항복강도 (MPa)', field: 'yieldStrength' },
            { label: '경도 (HV)', field: 'hardness' },
            { label: '연신율 (%)', field: 'elongation' }
          ].map(({ label, field }) => (
            <div key={field} className="input-group">
              <label className="input-label">
                {label}
              </label>
              <input
                type="number"
                className="input-field"
                placeholder="값 입력"
                value={inputValues[field]}
                onChange={(e) => handleInputChange(field, e.target.value)}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="action-buttons">
        <button
          className="analyze-btn"
          onClick={handleAnalysis}
          disabled={isAnalyzing}
        >
          🔬 분석 시작
        </button>
        <button
          className="reset-btn"
          onClick={handleReset}
        >
          🔄 초기화
        </button>
      </div>
    </div>
  );
};

export default Laboratory;