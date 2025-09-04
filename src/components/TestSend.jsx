import React, { useState } from 'react';
import axios from 'axios';

const TestSend = () => {
  const [response, setResponse] = useState('');
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [result, setResult] = useState('');

  const springSend = async () => { // 스프링 연동 테스트
    try {
      const res = await axios.post('http://localhost:8087/web/api/test', {
        message: '안녕 Spring!'
      });
      setResponse(res.data);
    } catch (err) {
      console.error('에러 발생:', err);
      setResponse('에러 발생');
    }
  };

  const fastapiSend = async () => { // 스프링 -> fastAPi 연동 테스트
    try {
      const res = await axios.post('http://localhost:8087/web/fastapi/send', {
        message: '안녕 FastAPI!'
      });
      setResponse(res.data); // FastAPI에서 받은 응답을 표시
    } catch (err) {
      console.error('에러 발생:', err);
      setResponse('에러 발생');
    }
  };

 const handleLogin = async () => { // 스프링 -> DB 연동 테스트
    try {
      const res = await axios.post('http://localhost:8087/web/api/login', {
        id,
        pw
      });
      setResult(res.data); // 성공 메시지 받기
    } catch (error) {
      console.error('로그인 요청 실패', error);
      setResult('서버 오류');
    }
  };


  return (
    <div>
      <div>
        <h2>React → Spring 연동 테스트</h2>
        <button onClick={springSend}>Spring에 메시지 보내기</button>
        <p>Spring 응답: {response}</p>
      </div>
      <div>
        <h2>React → fastapi 연동 테스트</h2>
        <button onClick={fastapiSend}>fastapi에 메시지 보내기</button>
        <p>Spring 응답: {response}</p>
      </div>
      <div>
        <input type="text" placeholder="아이디" onChange={(e) => setId(e.target.value)} />
        <input type="password" placeholder="비밀번호" onChange={(e) => setPw(e.target.value)} />
        <button onClick={handleLogin}>로그인</button>
        <p>{result}</p>
      </div>
    </div>

  );
};

export default TestSend;
