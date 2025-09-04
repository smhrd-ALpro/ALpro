import React, { useState } from 'react';
import axios from 'axios';
import "../Login_style/SelectionSignup.css";
import "../Login_style/Signup.css";

const Signup = () => {
  // 상태 정의
  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState('');
  const [busiCheckMsg, setBusiCheckMsg] = useState("");
  const [emailCheckMsg, setEmailCheckMsg] = useState("");
  const [showEmailAuth, setShowEmailAuth] = useState(false);
  const [certCode, setCertCode] = useState("");
  const [isEmailCertified, setIsEmailCertified] = useState(false);
  const [isEmailSending, setIsEmailSending] = useState(false);

  // 부서 인증 상태
  const [deptInfo, setDeptInfo] = useState(null); // { dept_idx, dept_name, busi_num }

  const [form, setForm] = useState({
    userId: '',
    name: '',
    userPw: '',
    confirmPw: '',
    email: '',
    busiNum: '',    // 사업자번호
    busiName: '',   // 회사명
    busiAddr: '',   // 회사 주소
    busiTel: '',    // 회사 전화
    deptRegNum: '', // 부서등록번호
    userType: '',
    deptIdx: null   // ★ 부서 사용자 PK
  });

  const [emailDomain, setEmailDomain] = useState("naver.com");

  // 회원유형 선택/이동
  const handleTypeSelect = (type) => {
    setSelectedType(type);
    let _userType = "";
    if (type === 'individual') _userType = "personal";
    if (type === 'corporate') _userType = "company";
    if (type === 'department') _userType = "department";
    setForm((prev) => ({ ...prev, userType: _userType }));
    // 부서 사용자일 때 인증 리셋
    if (type !== 'department') setDeptInfo(null);
  };
  const handleStep1Next = () => selectedType ? setStep(2) : alert('회원 유형을 선택하세요.');

  // 입력값 핸들러
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // 아이디 중복확인
  const checkUserId = async () => {
    if (!form.userId) return alert("아이디를 입력하세요");
    const res = await axios.get(`http://localhost:8087/web/controller/api/user/check-id?user_id=${form.userId}`);
    alert(res.data ? "이미 사용중인 아이디입니다." : "사용 가능한 아이디입니다.");
  };

  // 이메일 중복확인/인증
  const checkUseremail = async () => {
    if (!form.email) return alert("이메일을 입력하세요");
    const fullEmail = `${form.email}@${emailDomain}`;
    try {
      const res = await axios.get(`http://localhost:8087/web/controller/api/user/check-email?email=${fullEmail}`);
      if (res.data) {
        setEmailCheckMsg("이미 사용중인 이메일입니다.");
        setShowEmailAuth(false);
      } else {
        setEmailCheckMsg("사용 가능한 이메일입니다.");
        setShowEmailAuth(true);
      }
    } catch {
      setEmailCheckMsg("서버 오류");
      setShowEmailAuth(false);
    }
  };

  // 사업자번호 실시간 인증
  const handleCheckBusiNum = async () => {
    if (!form.busiNum) return alert("사업자번호를 입력하세요.");
    try {
      const res = await axios.post(
        'http://localhost:8087/web/controller/api/user/check-busi',
        { busi_num: form.busiNum.replace(/-/g, "") }
      );
      setBusiCheckMsg(res.data === true ? "인증된 사업자번호입니다." : "국세청에 등록되지 않은 사업자번호입니다.");
    } catch {
      setBusiCheckMsg("서버 오류");
    }
  };

  // ★ 부서 등록번호 인증: dept_idx 받아오기
  const handleCheckDeptRegNum = async () => {
    if (!form.deptRegNum) {
      alert("등록번호를 입력하세요.");
      return;
    }
    try {
      const res = await axios.get(
        `http://localhost:8087/web/controller/api/department/info?dept_reg_num=${form.deptRegNum}`
      );
      if (res.data && res.data.dept_idx) {
        setDeptInfo(res.data);
        setForm(prev => ({ ...prev, deptIdx: res.data.dept_idx }));
        alert(`[${res.data.dept_name}] 부서 인증 완료!`);
      } else {
        setDeptInfo(null);
        setForm(prev => ({ ...prev, deptIdx: null }));
        alert("등록번호가 유효하지 않습니다.");
      }
    } catch {
      setDeptInfo(null);
      setForm(prev => ({ ...prev, deptIdx: null }));
      alert("서버 오류");
    }
  };

  // 이메일 인증코드 발송/확인
  const sendEmailCode = async () => {
    setIsEmailSending(true);
    const fullEmail = `${form.email}@${emailDomain}`;
    try {
      const res = await axios.post(
        `http://localhost:8087/web/controller/api/user/send-email-code`,
        { email: fullEmail }
      );
      if (res.data) alert("인증 코드가 발송되었습니다.");
    } catch {
      alert("이메일 인증코드 발송 오류");
    }
    setIsEmailSending(false);
  };

  const checkEmailCode = async () => {
    const fullEmail = `${form.email}@${emailDomain}`;
    try {
      const res = await axios.post(
        `http://localhost:8087/web/controller/api/user/check-email-code`,
        { email: fullEmail, code: certCode }
      );
      if (res.data) {
        alert("이메일 인증 완료!");
        setIsEmailCertified(true);
      } else {
        alert("인증번호가 일치하지 않습니다.");
      }
    } catch {
      alert("서버 오류");
    }
  };

  // 회원가입 처리
  const handleRegister = async () => {
    // 공통 필수값 체크
    if (!form.userId || !form.userPw || !form.confirmPw || !form.email) {
      alert('모든 필드를 입력하세요.');
      return;
    }
    if (form.userPw !== form.confirmPw) {
      alert('비밀번호가 일치하지 않습니다.');
      return;
    }
    // 유형별 필수값 체크
    if (form.userType === "company") {
      if (
        !form.busiName?.trim() ||
        !form.busiAddr?.trim() ||
        !form.busiTel?.trim() ||
        !form.busiNum?.trim() 
      ) {
        console.log(form);
        alert('모든 필드를 입력하세요.');
        return;
      }
    }
    if (form.userType === "personal") {
      if (!form.name?.trim()) {
        alert('모든 필드를 입력하세요.');
        return;
      }
    }
    if (form.userType === "department") {
      if (!form.name?.trim() || !form.deptRegNum?.trim() || !form.deptIdx) {
        alert('모든 필드를 입력하세요.');
        return;
      }
    }
    const fullEmail = `${form.email}@${emailDomain}`;
    let payload = {
      user_id: form.userId,
      user_pw: form.userPw,
      user_type: form.userType, // "personal"|"company"|"department"
      email: fullEmail,
      user_name: form.name
    };
    // 분기별 엔드포인트/필드 세팅
    if (form.userType === "company") {
      payload = {
        ...payload,
        busi_num: form.busiNum,
        busi_name: form.busiName,
        busi_addr: form.busiAddr,
        busi_tel: form.busiTel
      };
      try {
        await axios.post('http://localhost:8087/web/controller/api/company/register', payload);
        setStep(3);
      } catch {
        alert('사업자 회원가입 실패!');
      }
      return;
    }
    if (form.userType === "department") {
      payload = {
        ...payload,
        dept_reg_num: form.deptRegNum,
        dept_idx: form.deptIdx // ★ dept_idx를 반드시 보냄
      };
      try {
        await axios.post('http://localhost:8087/web/controller/api/user/register', payload);
        setStep(3);
      } catch {
        alert('부서 사용자 회원가입 실패!');
      }
      return;
    }
    // 개인회원
    try {
      await axios.post('http://localhost:8087/web/controller/api/user/register', payload);
      setStep(3);
    } catch {
      alert('회원가입 실패!');
    }
  };

  // 타입별 타이틀
  const getMemberTypeTitle = () => {
    switch(selectedType) {
      case 'individual': return '개인';
      case 'corporate': return '사업자';
      case 'department': return '부서 사용자';
      default: return '';
    }
  };

  // 1단계: 회원유형 선택
  const renderStep1 = () => (
    <div className="member-selection-type-content">
      <div className="selection-section">
        <p className="selection-title">회원 유형을 선택하세요.</p>
        <div className="type-options">
          <div
            className={`type-option ${selectedType === 'individual' ? 'selected' : ''}`}
            onClick={() => handleTypeSelect('individual')}
          > 개인</div>
          <div
            className={`type-option ${selectedType === 'corporate' ? 'selected' : ''}`}
            onClick={() => handleTypeSelect('corporate')}
          > 사업자(기업)</div>
          <div
            className={`type-option ${selectedType === 'department' ? 'selected' : ''}`}
            onClick={() => handleTypeSelect('department')}
          > 부서 사용자</div>
        </div>
        <button className={`next-button ${selectedType ? 'active' : ''}`} onClick={handleStep1Next}>다음 단계</button>
      </div>
    </div>
  );

  // 2단계: 회원정보 입력
  const renderStep2 = () => (
    <div className="signup-container">
      <div className="resetpw-box">
        <h2 className="signup-title">{getMemberTypeTitle()} 회원가입</h2>
        <form>
          {/* 아이디 */}
          <div className="form-group">
            <label>아이디</label>
            <div className="input-with-button">
              <input type="text" name="userId" value={form.userId}
                onChange={handleChange} placeholder="6~16자/영문소문자, 숫자 사용가능" />
              <button type="button" onClick={checkUserId}>중복확인</button>
            </div>
          </div>
          {/* 비밀번호 */}
          <div className="form-group">
            <label>비밀번호</label>
            <input type="password" name="userPw" value={form.userPw} onChange={handleChange} placeholder="8~15자 영문, 숫자, 특수문자 모두 포함 가능" />
          </div>
          {/* 비밀번호 확인 */}
          <div className="form-group">
            <label>비밀번호 확인</label>
            <input type="password" name="confirmPw" value={form.confirmPw} onChange={handleChange} placeholder="비밀번호를 다시 입력해주세요" />
          </div>
          {/* 사업자: 회사명, 주소, 전화, 사업자번호 */}
          {selectedType === 'corporate' && (
            <>
              <div className="form-group">
                <label>회사명</label>
                <input
                  type="text"
                  name="busiName"
                  value={form.busiName}
                  onChange={handleChange}
                  placeholder="회사명(상호)"
                />
              </div>
              <div className="form-group">
                <label>회사 주소</label>
                <input
                  type="text"
                  name="busiAddr"
                  value={form.busiAddr}
                  onChange={handleChange}
                  placeholder="회사 주소"
                />
              </div>
              <div className="form-group">
                <label>회사 전화</label>
                <input
                  type="text"
                  name="busiTel"
                  value={form.busiTel}
                  onChange={handleChange}
                  placeholder="회사 전화번호"
                />
              </div>
              <div className="form-group">
                <label>사업자번호</label>
                <div className="input-with-button">
                  <input
                    type="text"
                    name="busiNum"
                    value={form.busiNum}
                    onChange={handleChange}
                    placeholder="사업자번호 입력"
                  />
                  <button type="button" onClick={handleCheckBusiNum}>인증확인</button>
                </div>
                {busiCheckMsg && (
                  <div style={{ color: busiCheckMsg.includes("인증된") ? "green" : "red", marginTop: 4 }}>
                    {busiCheckMsg}
                  </div>
                )}
              </div>
            </>
          )}

          {/* 부서 등록번호 */}
          {selectedType === 'department' && (
            <div className="form-group">
              <label>등록번호</label>
              <div className="input-with-button">
                <input
                  type="text"
                  name="deptRegNum"
                  value={form.deptRegNum}
                  onChange={handleChange}
                  placeholder="지급받은 등록번호를 입력해주세요"
                />
                <button type="button" onClick={handleCheckDeptRegNum}>인증확인</button>
              </div>
              {deptInfo && (
                <div style={{ color: "green", marginTop: 4 }}>
                  [{deptInfo.dept_name}] 부서 인증됨
                </div>
              )}
            </div>
          )}

          {/* 이름: 개인/부서만 */}
          {(selectedType === 'individual' || selectedType === 'department') && (
            <div className="form-group">
              <label>성명</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="성명" />
            </div>
          )}

          {/* 이메일 */}
          <div className="form-group email-group">
            <label>이메일</label>
            <div className="email-inputs">
              <input type="text" name="email" value={form.email} onChange={handleChange} placeholder="이메일" />
              <span>@</span>
              <select onChange={e => setEmailDomain(e.target.value)} value={emailDomain}>
                <option value="naver.com">naver.com</option>
                <option value="gmail.com">gmail.com</option>
                <option value="daum.net">daum.net</option>
              </select>
              <div className="input-with-button">
                <button type="button" onClick={checkUseremail}>중복확인</button>
              </div>
            </div>
            <div style={{ color: "red" }}>{emailCheckMsg}</div>
          </div>
          {/* 인증번호 입력 (이메일 중복체크 성공 시) */}
          {showEmailAuth && (
            <div style={{ marginTop: 8 }}>
              <button type="button" onClick={sendEmailCode}>인증하기</button>
              {isEmailSending && (
                <div style={{ color: "#2a85ff", marginTop: 6 }}>이메일이 발송 중입니다...</div>
              )}
              <input
                type="text"
                value={certCode}
                onChange={e => setCertCode(e.target.value)}
                placeholder="인증번호 입력"
                style={{ marginLeft: 8 }}
              />
              <button type="button" onClick={checkEmailCode}>확인</button>
            </div>
          )}
          {/* 가입 버튼 (이메일 인증 성공 시만 가능) */}
          <div style={{ marginTop: '30px', display: 'flex', gap: '10px' }}>
            <button type="button" className="verify-btn" onClick={() => setStep(1)} style={{ backgroundColor: '#ccc' }}>
              이전
            </button>
            <button
              type="button"
              className="verify-btn"
              onClick={handleRegister}
              disabled={!isEmailCertified}
            >
              회원가입
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // 3단계: 가입 완료
  const renderStep3 = () => (
    <div className="member-type-content">
      <div className="selection-section" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '20px' }}>🎉</div>
        <h2 style={{ marginBottom: '20px' }}>회원가입이 완료되었습니다!</h2>
        <p style={{ marginBottom: '30px', color: '#666' }}>
          {getMemberTypeTitle()} 회원으로 가입되었습니다.<br />
          이제 서비스를 이용하실 수 있습니다.
        </p>
        <button className="next-button active" onClick={() => window.location.href = '/login'}>
          로그인 페이지로 이동
        </button>
      </div>
    </div>
  );

  return (
    <div className="member-type-container">
      <div className="member-type-content">
        <h1 className="title">회원가입</h1>
        <div className="member-progress-bar">
          <div className={`progress-step ${step >= 1 ? 'active' : ''}`}>
            <div className="step-circle">1</div>
            <span>회원유형 선택</span>
          </div>
          <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
            <div className="step-circle">2</div>
            <span>회원정보 입력</span>
          </div>
          <div className={`progress-step ${step >= 3 ? 'active' : ''}`}>
            <div className="step-circle">3</div>
            <span>가입 완료</span>
          </div>
        </div>
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </div>
    </div>
  );
};

export default Signup;
