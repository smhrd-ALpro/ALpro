import React, { useState } from "react";
import "../Login_style/Login.css";
import axios from "axios";

const FindPw = () => {
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [userType, setUserType] = useState("personal");
  const [result, setResult] = useState("");

  const handleFindPw = async () => {
    if (!userId.trim() || !email.trim()) {
      alert("아이디와 이메일을 모두 입력하세요.");
      return;
    }

    try {
      const url =
        userType === "company"
          ? "http://localhost:8087/web/controller/api/company/find-pw"
          : "http://localhost:8087/web/controller/api/user/find-pw";

      const body =
        userType === "company"
          ? { busiName: userId, email }
          : { user_id: userId, email };

      const res = await axios.post(url, body);

      if (res.status === 200) {
        setResult("임시 비밀번호가 이메일로 전송되었습니다.");
      } else {
        setResult("일치하는 정보가 없습니다.");
      }
    } catch {
      setResult("서버 오류가 발생했습니다.");
    }
  };

  return (
    <div className="container">
      <div className="login-box">
        <select
          value={userType}
          onChange={(e) => setUserType(e.target.value)}
          style={{ marginBottom: "10px" }}
        >
          <option value="personal">개인 회원</option>
          <option value="department">부서 회원</option>
          <option value="company">기업 회원</option>
        </select>

        <div className="input-section">
          <input
            type="text"
            placeholder={userType === "company" ? "회사명" : "아이디"}
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          />
          <input
            type="text"
            placeholder="가입한 이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <button className="login-btn" onClick={handleFindPw}>
          비밀번호 찾기
        </button>
        {result && <div style={{ marginTop: 20 }}>{result}</div>}
      </div>
    </div>
  );
};

export default FindPw;
