import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { formatDate } from '../utils/date';

import '../my_style/Admin.css';



/* ──────────────────────────────────────────
   1. axios 인스턴스: 기본 URL + JWT 헤더
   ────────────────────────────────────────── */
const API_BASE =
  process.env.REACT_APP_API ??
  'http://localhost:8087/web/controller/api';            // 백엔드 기본 경로

const api = axios.create({ baseURL: API_BASE });
api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('jwt_token');           // 로그인 시 받은 JWT
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  console.log('[AXIOS] attach Auth header', cfg.headers.Authorization);
  return cfg;
});

/* ──────────────────────────────────────────
   2. 컴포넌트
   ────────────────────────────────────────── */
const Admin = () => {
  /* ─────────── 상태 ─────────── */
  const [activeTab, setActiveTab] = useState('inquiries');
  const [showNotification, setShowNotification] = useState(true);

  const [inquiries, setInquiries] = useState([]);   // 문의 목록
  const [users,      setUsers]      = useState([]); // 사용자 목록

  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [replyText,       setReplyText]       = useState('');
  const [statusFilter,    setStatusFilter]    = useState('');
  const [searchTerm,      setSearchTerm]      = useState('');

  /* ─────────── 초기 데이터 로드 ─────────── */
  useEffect(() => {
    fetchInquiries();
    fetchUsers();
    // eslint-disable-next-line
  }, []);

  /* ─────────── REST 호출 함수들 ─────────── */
  async function fetchInquiries() {
    try {
      const { data } = await api.get('/admin/question/list');   // GET ①
      setInquiries(data);
    } catch (e) {
      console.error('문의 목록 로드 실패', e);
    }
  }

 async function fetchUsers() {
  try {
    const { data } = await api.get('/admin/user/list');   // GET

    /* ① 관리자 계정 필터링 + ② camelCase 매핑 */
    const mapped = data
      .filter(u => u.user_type !== 'ADMIN')      // admin 숨김
      .map((u, idx) => ({
        id: idx + 1,              // 번호
        uid: u.user_id,                             
        name: u.user_name,                       // 이름
        email: u.email,
        busiName: u.busi_name ?? '',
        businessNumber: u.busi_num ?? '',
        joinDate: formatDate(u.created_at),      // 가입일
        lastLogin: u.last_login
          ? formatDate(u.last_login)
          : '-',                                 // 최종 로그인(없으면 '-')
        status:
          u.status === 'ACTIVE'
            ? '활성'
            : u.status === 'WAIT'
            ? '대기중'
            : '비활성'
      }));

    setUsers(mapped);            // ← ③ 여기서 상태 저장
  } catch (e) {
    console.error('유저 목록 로드 실패', e);
  }
}

  

  /* 답변 등록 → POST /admin/question/{qidx}/answer */
  const addReply = async () => {
    if (!replyText.trim() || !selectedInquiry) return;
    try {
      await api.post(`/admin/question/${selectedInquiry.id}/answer`,
                     { answer_content: replyText });
      setReplyText('');
      const { data } = await api.get(`/admin/question/${selectedInquiry.id}`);
      setSelectedInquiry({ ...data, replies: data.replies ?? [] });
      fetchInquiries();
    } catch (err) {
      alert('답변 등록에 실패했습니다.');
    }
  };

  /* 사용자 승인/거부 */
  const approveUser = (uid) =>
    api
      .patch(`/admin/user/${uid}/approve`)                       // PATCH ⑤
      .then(fetchUsers);

  const rejectUser = (uid) =>
    api
      .patch(`/admin/user/${uid}/reject`)                        // PATCH ⑥
      .then(fetchUsers);
   const handleInquiryClick = async inq => {
    try {
      const { data } = await api.get(`/admin/question/${inq.id}`);
      setSelectedInquiry({
        ...data,
        replies: data.replies ?? []        // ★ null 방지
      });
    } catch (err) {
      console.error('문의 상세 조회 실패', err);
      alert('문의 상세를 불러오지 못했습니다.');
    }
  };

const handleUserApproval  = (uid) => approveUser(uid);   // JSX에서 부르는 이름
const handleUserRejection = (uid) => rejectUser(uid);    // JSX에서 부르는 이름
  /* ─────────── 파생 데이터 (알림·검색·필터) ─────────── */
  const pendingInquiries   = inquiries.filter((v) => v.status === '답변대기');
  const processingInquiries= inquiries.filter((v) => v.status === '처리중');
  const pendingUsers       = users.filter((u) => u.status === '대기중');

  const filteredInquiries = inquiries.filter((v) => {
    const mStatus = statusFilter === '' || v.status === statusFilter;
    const q = searchTerm.toLowerCase();
    const mSearch =
      searchTerm === '' ||
      v.title.toLowerCase().includes(q) ||
      v.author.toLowerCase().includes(q) ||
      (v.businessNumber ?? '').includes(searchTerm);
    return mStatus && mSearch;
  });

  const filteredUsers = users.filter((u) => {
    const q = searchTerm.toLowerCase();
    return (
      searchTerm === '' ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.businessNumber ?? '').includes(searchTerm) ||
      u.company.toLowerCase().includes(q)
    );
  });

  /* ─────────── 유틸(뱃지 색상) ─────────── */
  const getStatusClass = (s) =>
    s === '답변완료'
      ? 'admin-status-completed'
      : s === '처리중'
      ? 'admin-status-processing'
      : 'admin-status-waiting';

  const getUserStatusClass = (s) =>
  s === 'ACTIVE' ? 'admin-user-active'
  : s === 'WAIT' ? 'admin-user-pending'
  : 'admin-user-reject';

  return (
    <div className="admin-container">
      {/* 알림 모달 */}
      {showNotification && (
        <div className="admin-modal-overlay">
          <div className="admin-notification-modal">
            <div className="admin-modal-header">
              <h2>📬 새로운 알림</h2>
              <button 
                className="admin-close-btn"
                onClick={() => setShowNotification(false)}
              >
                ×
              </button>
            </div>
            <div className="admin-modal-content">
              <div className="admin-notification-content">
                <div className="admin-notification-stats">
                  <div className="admin-stat-item admin-urgent">
                    <span className="admin-stat-number">{pendingInquiries.length}</span>
                    <span className="admin-stat-label">답변 대기 중인 문의</span>
                  </div>
                  <div className="admin-stat-item">
                    <span className="admin-stat-number">{processingInquiries.length}</span>
                    <span className="admin-stat-label">처리 중인 문의</span>
                  </div>
                  <div className="admin-stat-item admin-warning">
                    <span className="admin-stat-number">{pendingUsers.length}</span>
                    <span className="admin-stat-label">승인 대기 중인 사용자</span>
                  </div>
                </div>
                <p className="admin-notification-message">
                  {pendingInquiries.length > 0 && '처리가 필요한 문의가 있습니다. '}
                  {pendingUsers.length > 0 && '승인 대기 중인 사용자가 있습니다. '}
                  확인해 주세요.
                </p>
              </div>
              <div className="admin-modal-actions">
                <button 
                  className="admin-btn admin-btn-primary"
                  onClick={() => {
                    setShowNotification(false);
                    setActiveTab('inquiries');
                  }}
                >
                  문의 확인하기
                </button>
                <button 
                  className="admin-btn admin-btn-secondary"
                  onClick={() => {
                    setShowNotification(false);
                    setActiveTab('users');
                  }}
                >
                  사용자 확인하기
                </button>
                <button 
                  className="admin-btn admin-btn-outline"
                  onClick={() => setShowNotification(false)}
                >
                  나중에 확인
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 메인 컨텐츠 */}
      <div className="admin-main-content">
        <div className="admin-content-header">
          <div className="admin-header-left">
            <div className="admin-tab-buttons">
              <button 
                className={`admin-tab-btn ${activeTab === 'inquiries' ? 'active' : ''}`}
                onClick={() => setActiveTab('inquiries')}
              >
                문의 관리
              </button>
              <button 
                className={`admin-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
                onClick={() => setActiveTab('users')}
              >
                사용자 관리
              </button>
            </div>
          </div>
        </div>

        {activeTab === 'inquiries' && (
          <div className="admin-content-section">
            {/* 필터 및 검색 */}
            <div className="admin-filters-section">
              <div className="admin-search-box">
                <input 
                  type="text" 
                  placeholder="제목, 작성자, 사업자번호로 검색..." 
                  className="admin-search-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select 
                className="admin-filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">전체 상태</option>
                <option value="답변대기">답변대기</option>
                <option value="처리중">처리중</option>
                <option value="답변완료">답변완료</option>
              </select>
            </div>

            {/* 문의 테이블 */}
            <div className="admin-table-container">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>번호</th>
                    <th>제목</th>
                    <th>작성자</th>
                    <th>작성일</th>
                    <th>상태</th>
                    <th>작업</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInquiries?.map((inquiry) => (
                    <tr key={inquiry.id} className="admin-table-row">
                      <td>{inquiry.id}</td>
                      <td className="admin-title-cell">{inquiry.title}</td>
                      <td>{inquiry.authorId}</td>
                      <td>{formatDate(inquiry.createdAt)}</td>
                      <td>
                        <span className={`admin-status-badge ${getStatusClass(inquiry.status)}`}>
                          {inquiry.status}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="admin-btn admin-btn-sm admin-btn-outline"
                          onClick={() => handleInquiryClick(inquiry)}
                        >
                          보기
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="admin-content-section">
            {/* 검색 */}
            <div className="admin-filters-section">
              <div className="admin-search-box">
                <input 
                  type="text" 
                  placeholder="이름, 이메일, 회사명, 사업자번호로 검색..." 
                  className="admin-search-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* 사용자 테이블 */}
            <div className="admin-table-container">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>번호</th>
                    <th>이름</th>
                    <th>이메일</th>
                    <th>회사명</th>
                    <th>사업자번호</th>
                    <th>가입일</th>
                    <th>최종 로그인</th>
                    <th>상태</th>
                    <th>작업</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="admin-table-row">
                      <td>{user.id}</td>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.busiName || '-'}</td>
                      <td>{user.businessNumber}</td>
                      <td>{user.joinDate}</td>
                      <td>{user.lastLogin}</td>
                      <td>
                        <span className={`admin-status-badge ${getUserStatusClass(user.status)}`}>
                          {user.status}
                        </span>
                      </td>
                      <td>
                        <div className="admin-action-buttons">
                          {user.status !== '활성' && (
                            <button 
                              className="admin-btn admin-btn-sm admin-btn-success"
                              onClick={() => handleUserApproval(user.uid)}
                            >
                              승인
                            </button>
                          )}
                          {user.status !== '비활성' && (
                            <button 
                              className="admin-btn admin-btn-sm admin-btn-danger"
                              onClick={() => handleUserRejection(user.uid)}
                            >
                              거부
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* 문의 상세 모달 */}
      {selectedInquiry && (
        <div className="admin-modal-overlay">
          <div className="admin-inquiry-modal">
            <div className="admin-modal-header">
              <h2>문의 상세</h2>
              <button 
                className="admin-close-btn"
                onClick={() => setSelectedInquiry(null)}
              >
                ×
              </button>
            </div>
            <div className="admin-modal-content">
              <div className="admin-inquiry-info">
                <h3>{selectedInquiry.title}</h3>
                <div className="admin-inquiry-meta">
                  <div className="admin-meta-item">
                    <span className="admin-meta-label">작성자:</span>
                    <span className="admin-meta-value">{selectedInquiry.authorId}</span>
                  </div>
                  <div className="admin-meta-item">
                    <span className="admin-meta-label">작성일:</span>
                    + <span className="admin-meta-value">{formatDate(selectedInquiry.createdAt)}</span>
                  </div>
                  <div className="admin-meta-item">
                    <span className="admin-meta-label">상태:</span>
                    <span className={`admin-status-badge ${getStatusClass(selectedInquiry.status)}`}>
                      {selectedInquiry.status}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="admin-inquiry-content">
                <h4>문의 내용</h4>
                <div className="admin-content-box">
                  {selectedInquiry.content}
                </div>
              </div>
              
              <div className="admin-replies-section">
                <h4>답변 내역 ({selectedInquiry?.replies?.length})</h4>
                {selectedInquiry?.replies?.length > 0 ? (
                  <div className="admin-replies-list">
                    {selectedInquiry.replies.map((reply) => (
                      <div 
                        key={reply.id} 
                        className={`admin-reply-item ${reply.isAdmin ? 'admin-admin-reply' : 'admin-user-reply'}`}
                      >
                        <div className="admin-reply-header">
                          <div className="admin-reply-author">
                            {reply.isAdmin && <span className="admin-admin-badge">관리자</span>}
                            <span className="admin-author-name">{reply.author}</span>
                          </div>
                          <span className="admin-reply-time">
                            {formatDate(reply.createdAt)}
                          </span>
                        </div>
                        <div className="admin-reply-content">
                          {reply.content}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="admin-no-replies">
                    아직 답변이 없습니다.
                  </div>
                )}

                <div className="admin-reply-form">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="관리자 답변을 입력하세요..."
                    className="admin-reply-textarea"
                    rows="4"
                  />
                  <div className="admin-reply-actions">
                    <button 
                      onClick={addReply}
                      className="admin-btn admin-btn-primary"
                      disabled={!replyText.trim()}
                    >
                      답변 등록
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
