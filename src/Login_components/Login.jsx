import React, { useEffect, useState } from 'react';
import "../Login_style/Login.css";
import { useNavigate } from "react-router-dom";
import axios from 'axios';

const Login = () => {
  const navigate = useNavigate();
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [rememberLogin, setRememberLogin] = useState(false);

  // 회원유형 (personal | company | department)
  const [userType, setUserType] = useState('personal');

  useEffect(() => {
    // 로그인 상태 체크를 더 정확하게 수정
    const user = localStorage.getItem('user');
    const token = localStorage.getItem('jwt_token');
    const rememberLogin = localStorage.getItem('rememberLogin');

    // rememberLogin이 true인 경우에만 자동 로그인 허용
    if (user && token && rememberLogin === 'true') {
      try {
        JSON.parse(user); // user 데이터가 유효한 JSON인지 확인
        navigate('/main');
      } catch (error) {
        // 잘못된 데이터가 있으면 제거
        localStorage.removeItem('user');
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user_type');
        localStorage.removeItem('rememberLogin');
      }
    } else {
      // rememberLogin이 false이거나 없는 경우 모든 인증 데이터 제거
      localStorage.removeItem('user');
      localStorage.removeItem('jwt_token');
      localStorage.removeItem('user_type');
      localStorage.removeItem('rememberLogin');
    }
  }, [navigate]);

  const login = async () => {
    if (!id.trim()) return alert("아이디를 입력해주세요.");
    if (!pw.trim()) return alert("비밀번호를 입력해주세요.");

    let url = "";
    if (userType === "personal" || userType === "department")
      url = "/controller/api/user/login";
    else if (userType === "company")
      url = "/controller/api/company/login";

    try {
      // user_type도 함께 보내는 구조(부서 사용자는 user 엔드포인트)
      const res = await axios.post(
        "http://localhost:8087/web" + url,
        { user_id: id, user_pw: pw, user_type: userType },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          withCredentials: true, // 중요한 부분
        }
      );
      const data = res.data;
      // company만 company, 나머지는 user로 받음
      const token = data.token;
      const userObj = data.company || data.user;
      if (token && userObj) {
        localStorage.setItem("jwt_token", token);
        localStorage.setItem("user", JSON.stringify(userObj));
        
        // 사용자 유형 설정
        let actualUserType;
        if (userObj.user_type === 'admin' || userObj.user_type === 'ADMIN') {
          actualUserType = 'admin';
          console.log('관리자 로그인 감지:', userObj.user_id);
        } else if (userType === 'company' || data.company) {
          // 사업자 로그인인 경우
          actualUserType = 'company';
          console.log('사업자 로그인 감지:', userObj.user_id);
        } else {
          actualUserType = userType;
        }
        
        localStorage.setItem("user_type", actualUserType);
        console.log('저장된 user_type:', actualUserType);
        
        if (rememberLogin) localStorage.setItem("rememberLogin", "true");
        
        // 로그인 상태 변경 이벤트 발생
        window.dispatchEvent(new Event('loginStatusChanged'));
        
        // admin 사용자인 경우 특별한 메시지 표시
        if (userObj.user_type === 'admin' || userObj.user_type === 'ADMIN') {
          alert("관리자님 환영합니다!");
        } else if (actualUserType === 'company') {
          alert("사업자님 환영합니다!");
        } else {
          alert(
            (userObj.user_name ||
              userObj.busi_name ||
              userObj.dept_name ||
              userObj.name ||
              "회원") + "님 환영합니다!"
          );
        }
        navigate('/main'); // 로그인 성공 후 메인으로 이동
      } else {
        alert("아이디 또는 비밀번호가 일치하지 않습니다.");
      }
    } catch (error) {
      console.error("로그인 에러:", error);
      alert("로그인 실패!");
    }
  };

  // 엔터키 로그인 지원
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') login();
  };

  const handleSignup = () => navigate("/signup");

  return (
    <div className="container">
      <div className="login-box">
        {/* 회원유형 라디오 버튼 */}
        <div style={{ marginBottom: 16, textAlign: 'center' }}>
          <label>
            <input
              type="radio"
              value="personal"
              checked={userType === 'personal'}
              onChange={() => setUserType('personal')}
            /> 개인
          </label>
          <label style={{ marginLeft: 16 }}>
            <input
              type="radio"
              value="company"
              checked={userType === 'company'}
              onChange={() => setUserType('company')}
            /> 사업자
          </label>
          <label style={{ marginLeft: 16 }}>
            <input
              type="radio"
              value="department"
              checked={userType === 'department'}
              onChange={() => setUserType('department')}
            /> 부서
          </label>
        </div>

        <div className="input-section">
          <input
            type="text"
            placeholder="ID"
            value={id}
            onChange={(e) => setId(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <input
            type="password"
            placeholder="PW"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            onKeyPress={handleKeyPress}
          />
        </div>

        <div className="options">
          <div>
            <button onClick={() => navigate("/find-id")} className="link-btn">아이디찾기</button>
            <button onClick={() => navigate("/find-pw")} className="link-btn">비밀번호찾기</button>
          </div>
          <label>
            <input
              type="checkbox"
              checked={rememberLogin}
              onChange={(e) => setRememberLogin(e.target.checked)}
            />
            로그인 상태 유지
          </label>
        </div>

        <button className="login-btn" onClick={login}>로그인</button>
        <button onClick={handleSignup} className="signup-btn">회원가입</button>
      </div>
    </div>
  );
};

export default Login;