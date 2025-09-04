import React, { useState } from "react";
import "../Login_style/Login.css";
import axios from "axios";

const FindId = () => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [userType, setUserType] = useState("personal");
  const [foundId, setFoundId] = useState("");

  const handleFindId = async () => {
    if (!name.trim() || !email.trim()) {
      alert("이름과 이메일을 모두 입력하세요.");
      return;
    }

    try {
      const url =
        userType === "company"
          ? "http://localhost:8087/web/controller/api/company/find-id"
          : "http://localhost:8087/web/controller/api/user/find-id";

      const body =
        userType === "company"
          ? { busi_name: name, email }
          : { name, email };

      const res = await axios.post(url, body);
      setFoundId(res.data || "아이디를 찾을 수 없습니다.");
    } catch {
      setFoundId("서버 오류가 발생했습니다.");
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
            placeholder={userType === "company" ? "회사명" : "이름"}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            type="text"
            placeholder="가입한 이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <button className="login-btn" onClick={handleFindId}>
          아이디 찾기
        </button>
        {foundId && <div style={{ marginTop: 20 }}>{foundId}</div>}
      </div>
    </div>
  );
};

export default FindId;
