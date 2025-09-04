// App.js
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Navigate } from 'react-router-dom';
import Sidebar from './bar_components/Siderbar';
import Header from './bar_components/Header';
import Home from './main_components/Home';
import MyPage from './my_components/MyPage';
import Laboratory from './Laboratory_components/Laboratory';
import Login from './Login_components/Login';
import Signup from './Login_components/Signup';
import FindId from './Login_components/Findid';
import FindPw from './Login_components/Findpw';
import AddFile from './Laboratory_components/AddFile';
import Guide from './main_components/UserGuide';
import Price from './Laboratory_components/Price';
import Record from './Laboratory_components/Record';
import Question from './my_components/Question';
import EditUser from './Login_components/EditUser';
import BusinessAdmin from './my_components/BusinessAdmin';
import Admin from './my_components/Admin';
import RequireAdmin from './my_components/RequireAdmin';
import RequireCompany from './my_components/RequireCompany';
import LoginRequiredMessage from './Laboratory_components/LoginRequiredMessage';
import './App.css';

function PrivateRoute({ element: Element }) {
  const user = localStorage.getItem('user');
  const token = localStorage.getItem('jwt_token');
  const isLoggedIn = !!(user && token);
  return isLoggedIn ? <Element /> : <LoginRequiredMessage />;
}

function AppContent() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // 로그인 상태 체크를 더 정확하게 수정
  const getLoginStatus = () => {
    try {
      const user = localStorage.getItem('user');
      const token = localStorage.getItem('jwt_token');
      return !!(user && token); // 둘 다 있어야 로그인 상태로 간주
    } catch (error) {
      return false;
    }
  };
  
  const isLoggedIn = getLoginStatus();

  console.log('Current pathname:', location.pathname);
  console.log('Is logged in:', isLoggedIn);

  // header를 숨길 페이지들 정의
  const pagesWithoutHeader = ['/', '/main', '/guide', '/login', '/signup', '/member-type-selection', '/find-id', '/find-pw', '/editUser'];
  const shouldHideHeader = pagesWithoutHeader.includes(location.pathname);

  return (
    <div className="App">
      <Sidebar />
      
      {/* header를 숨길 페이지가 아닐 때만 Header 렌더링 */}
      {!shouldHideHeader && (
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />
      )}

      {/* 메인 콘텐츠 영역 */}
      <div className={`main-content ${!shouldHideHeader ? 'with-header' : ''}`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/main" element={<Home />} />
          <Route path="/guide" element={<Guide />}/>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/find-pw" element={<FindPw />} />
          <Route path="/find-id" element={<FindId />} />
          <Route path="/editUser" element={<EditUser />} />
          <Route path="/question" element={<PrivateRoute element={Question} />} />

          {/* Protected Routes */}
          <Route path="/mypage" element={<PrivateRoute element={MyPage} />} />
          <Route path="/laboratory" element={<PrivateRoute element={Laboratory} />} />
          <Route path="/material" element={<PrivateRoute element={Price} />} />
          <Route path="/records" element={<PrivateRoute element={Record} />} />
          <Route path="/addfile" element={<PrivateRoute element={AddFile} />} />
          <Route path="/businessAdmin" element={<RequireCompany><BusinessAdmin /></RequireCompany>} />
          <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;