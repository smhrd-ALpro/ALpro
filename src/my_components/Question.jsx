import React, { useState, useEffect } from "react";
import axios from "axios";
import "../my_style/Question.css";

/* ------------------------------------------------------------------
 * 문의‧답변 게시판 (UI/스타일 원본 유지)
 *  - 기존 더미 데이터를 실 백엔드 연동으로 교체
 *  - 로그인 사용자가 아니면 글·답변 작성 불가
 * ------------------------------------------------------------------
 *   목록        GET  http://localhost:8087/web/controller/api/question/list
 *   상세        GET  http://localhost:8087/web/controller/api/question/{qid}
 *   답변목록    GET  http://localhost:8087/web/controller/api/question/{qid}/answer
 *   문의등록    POST http://localhost:8087/web/controller/api/question/create
 *   답변등록    POST http://localhost:8087/web/controller/api/question/{qid}/answer
 * ------------------------------------------------------------------
 */

const API = "http://localhost:8087/web/controller/api/question";

const Question = () => {
  /* ------------------------------- 상태 ------------------------------ */
  const [inquiries, setInquiries] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [formData, setFormData] = useState({ title: "", content: "", files: [] });

  // 로그인 정보 (localStorage 에 저장돼 있다고 가정)
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("jwt_token");
  const isLoggedIn = !!token && !!user.user_id;
  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
  const displayName = user.busi_name || user.user_name || user.user_id || "";

  /* ---------------------------- 최초 목록 로드 --------------------------- */
  useEffect(() => {
    loadList();
  }, []);

  const loadList = async () => {
    try {
      const res = await axios.get(`${API}/list`, { headers: authHeaders });
      // 전체 글을 보여줌 (filter 제거)
      const mapped = res.data.map((q) => ({
        id: q.id,
        title: q.title,
        author: q.authorId, // 작성자 이름 결정
        date: (q.createdAt || "").split("T")[0],
        status: q.status,
        content: q.content,
        files: [],
        replies: []
      }));
      setInquiries(mapped);
    } catch (e) {
      console.error("목록 로드 실패", e);
    }
  };

  const loadDetail = async (qid) => {
    try {
      const [qRes, aRes] = await Promise.all([
        axios.get(`${API}/${qid}`, { headers: authHeaders }),
        axios.get(`${API}/${qid}/answer`, { headers: authHeaders })
      ]);
      const q = qRes.data;
      // 본인 글이 아니면 상세를 보여주지 않음
      if (q.authorId !== user.user_id) {
        alert("본인이 작성한 글만 볼 수 있습니다.");
        return;
      }

      const replies = (aRes.data || [])
        .filter(Boolean)                      // ① null-slot 제거
        .map(a => ({
          id:      a.answer_idx,
          author:  a.admin_id,
          date:    a.created_at.split("T")[0],
          time:    new Date(a.created_at)
                     .toLocaleTimeString("ko-KR",
                       { hour: "2-digit", minute: "2-digit", hour12: false }),
          content: a.answer_content,
          /* 관리자 여부를 여기서 주입 (지금은 모두 admin_id 이므로 true) */
          isAdmin: !!a.admin_id
        }));

      setSelectedInquiry({
        id: q.id,
        title: q.title,
        author: q.authorId,
        date: (q.createdAt || "").split("T")[0],
        status: q.status,
        content: q.content,
        files: [],
        replies
      });
    } catch (e) {
      console.error("상세 로드 실패", e);
    }
  };

  /* -------------------------- 입력 핸들러 -------------------------- */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  /* ----------------------- 파일 첨부 (미리보기 전용) ----------------------- */
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const fileData = files.map((file) => ({
      id: Date.now() + Math.random(),
      name: file.name,
      size: file.size,
      type: file.type,
      url: URL.createObjectURL(file)
    }));
    setFormData((prev) => ({ ...prev, files: [...prev.files, ...fileData] }));
  };

  const removeFile = (fileId) => {
    setFormData((prev) => ({ ...prev, files: prev.files.filter((f) => f.id !== fileId) }));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const isImageFile = (type) => type.startsWith("image/");

  /* -------------------------- 새 문의 등록 --------------------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) { alert("로그인 필요"); return; }
    try {
      await axios.post(
        `${API}/create`,
        {
          title: formData.title,
          content: formData.content
        },
        { headers: { ...authHeaders, "Content-Type": "application/json" } }
      );
      setFormData({ title: "", content: "", files: [] });
      setShowForm(false);
      await loadList();
    } catch (e) {
      console.error("문의 등록 실패", e);
    }
  };

  /* ----------------------------- 답변 등록 ---------------------------- */
  const addReply = async () => {
    if (!replyText.trim() || !selectedInquiry) return;
    if (!isLoggedIn) { alert("로그인 필요"); return; }
    try {
      await axios.post(
        `${API}/${selectedInquiry.id}/answer`,
        { admin_id: user.user_id, answer_content: replyText },
        { headers: { ...authHeaders, "Content-Type": "application/json" } }
      );
      setReplyText("");
      await loadDetail(selectedInquiry.id);
      await loadList();
    } catch (e) {
      console.error("답변 등록 실패", e);
    }
  };

  /* ----------------------------- 행 클릭 ----------------------------- */
  const handleRowClick = (inquiry) => {
    if (inquiry.author !== user.user_id) {
      alert("본인이 작성한 글만 볼 수 있습니다.");
      return;
    }
    loadDetail(inquiry.id);
  };

  /* ----------------------------- 상태 색상 ----------------------------- */
  const getStatusClass = (status) => {
    switch (status) {
      case "답변완료":
        return "inquiryboard-status-completed";
      case "처리중":
        return "inquiryboard-status-processing";
      default:
        return "inquiryboard-status-waiting";
    }
  };

    return (
    <div className="inquiryboard-container">
      {/* 헤더 */}
      <div className="inquiryboard-header">
        <h1 className="inquiryboard-title">문의 게시판</h1>
        <button className="inquiryboard-write-btn" onClick={() => {
          if (!isLoggedIn) { alert("로그인이 필요합니다."); return; }
          setShowForm(true);
        }}>문의 작성</button>
      </div>

      {/* ------------------ 새 문의 작성 모달 ------------------ */}
      {showForm && (
        <div className="inquiryboard-modal-overlay">
          <div className="inquiryboard-modal">
            <div className="inquiryboard-modal-header">
              <h2>새 문의 작성</h2>
              <button className="inquiryboard-close-btn" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form className="inquiryboard-form" onSubmit={handleSubmit}>
              <div className="inquiryboard-form-group">
                <label className="inquiryboard-label">제목</label>
                <input type="text" name="title" value={formData.title} onChange={handleInputChange} className="inquiryboard-input" required />
              </div>
              <div className="inquiryboard-form-group">
                <label className="inquiryboard-label">작성자</label>
                <input type="text" value={displayName} disabled className="inquiryboard-input" />
              </div>
              <div className="inquiryboard-form-group">
                <label className="inquiryboard-label">내용</label>
                <textarea name="content" value={formData.content} onChange={handleInputChange} className="inquiryboard-textarea" rows="5" required />
              </div>
              {/* 파일 첨부 (프론트 미리보기만) */}
              <div className="inquiryboard-form-group">
                <label className="inquiryboard-label">파일 첨부</label>
                <div className="inquiryboard-file-upload">
                  <input type="file" id="file-input" multiple accept="image/*,.pdf,.doc,.docx,.txt,.hwp" onChange={handleFileChange} className="inquiryboard-file-input" />
                  <label htmlFor="file-input" className="inquiryboard-file-label"><span className="inquiryboard-file-icon">📁</span>파일 선택</label>
                  <span className="inquiryboard-file-hint">이미지, PDF, DOC, TXT, HWP 파일 첨부 가능 (최대 10MB)</span>
                </div>
                {formData.files.length > 0 && (
                  <div className="inquiryboard-file-list">
                    {formData.files.map((file) => (
                      <div key={file.id} className="inquiryboard-file-item">
                        <div className="inquiryboard-file-info">
                          {isImageFile(file.type) ? (
                            <img src={file.url} alt={file.name} className="inquiryboard-file-preview" />
                          ) : (
                            <div className="inquiryboard-file-icon-default">📄</div>
                          )}
                          <div className="inquiryboard-file-details">
                            <span className="inquiryboard-file-name">{file.name}</span>
                            <span className="inquiryboard-file-size">{formatFileSize(file.size)}</span>
                          </div>
                        </div>
                        <button type="button" onClick={() => removeFile(file.id)} className="inquiryboard-file-remove">×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="inquiryboard-form-actions">
                <button type="submit" className="inquiryboard-submit-btn">문의 등록</button>
                <button type="button" className="inquiryboard-cancel-btn" onClick={() => setShowForm(false)}>취소</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="inquiryboard-table-container">
        <table className="inquiryboard-table">
          <thead>
            <tr className="inquiryboard-table-header">
              <th className="inquiryboard-th">번호</th>
              <th className="inquiryboard-th">제목</th>
              <th className="inquiryboard-th">작성자</th>
              <th className="inquiryboard-th">작성일</th>
              <th className="inquiryboard-th">상태</th>
            </tr>
          </thead>
          <tbody>
            {inquiries.map((inquiry) => (
              <tr 
                key={inquiry.id} 
                className="inquiryboard-table-row"
                onClick={() => handleRowClick(inquiry)}
              >
                <td className="inquiryboard-td">{inquiry.id}</td>
                <td className="inquiryboard-td inquiryboard-title-cell">
                  {inquiry.title}
                </td>
                <td className="inquiryboard-td">{inquiry.author}</td>
                <td className="inquiryboard-td">{inquiry.date}</td>
                <td className="inquiryboard-td">
                  <span className={`inquiryboard-status ${getStatusClass(inquiry.status)}`}>
                    {inquiry.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedInquiry && (
        <div className="inquiryboard-modal-overlay">
          <div className="inquiryboard-detail-modal">
            <div className="inquiryboard-modal-header">
              <h2>문의 상세</h2>
              <button 
                className="inquiryboard-close-btn"
                onClick={() => setSelectedInquiry(null)}
              >
                ×
              </button>
            </div>
            <div className="inquiryboard-detail-content">
              <div className="inquiryboard-detail-info">
                <h3 className="inquiryboard-detail-title">{selectedInquiry.title}</h3>
                <div className="inquiryboard-detail-meta">
                  <span>작성자: {selectedInquiry.author}</span>
                  <span>작성일: {selectedInquiry.date}</span>
                  <span className={`inquiryboard-status ${getStatusClass(selectedInquiry.status)}`}>
                    {selectedInquiry.status}
                  </span>
                </div>
              </div>
              <div className="inquiryboard-detail-body">
                <p>{selectedInquiry.content}</p>
                {selectedInquiry.files && selectedInquiry.files.length > 0 && (
                  <div className="inquiryboard-detail-files">
                    <h4>첨부파일</h4>
                    <div className="inquiryboard-file-list">
                      {selectedInquiry.files.map((file) => (
                        <div key={file.id} className="inquiryboard-file-item">
                          <div className="inquiryboard-file-info">
                            {isImageFile(file.type) ? (
                              <img 
                                src={file.url} 
                                alt={file.name}
                                className="inquiryboard-file-preview"
                                onClick={() => window.open(file.url, '_blank')}
                                style={{ cursor: 'pointer' }}
                              />
                            ) : (
                              <div className="inquiryboard-file-icon-default">📄</div>
                            )}
                            <div className="inquiryboard-file-details">
                              <span className="inquiryboard-file-name">{file.name}</span>
                              <span className="inquiryboard-file-size">{formatFileSize(file.size)}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => window.open(file.url, '_blank')}
                            className="inquiryboard-file-download"
                          >
                            보기
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              {/* 답변/댓글 섹션 */}
              <div className="inquiryboard-replies-section">
                {/* ✅ 안전하게 길이 계산 */}
                {(() => {
                    const replies = (selectedInquiry.replies || []).filter(Boolean);
                    return (
                      <h4 className="inquiryboard-replies-title">
                         답변 ({replies.length})
                      </h4>
                      );
                  })()}

                { (selectedInquiry.replies || []).filter(Boolean).length ? (
                  <div className="inquiryboard-replies-list">
                    {(selectedInquiry.replies || []).filter(Boolean).map(reply => (
                      <div 
                        key={reply.id} 
                        className={`inquiryboard-reply-item ${reply.isAdmin ? 'inquiryboard-admin-reply' : 'inquiryboard-user-reply'}`}
                      >
                        <div className="inquiryboard-reply-header">
                          <div className="inquiryboard-reply-author">
                            {reply.isAdmin && <span className="inquiryboard-admin-badge">관리자</span>}
                            <span className="inquiryboard-reply-name">{reply.author}</span>
                          </div>
                          <span className="inquiryboard-reply-time">
                            {reply.date} {reply.time}
                          </span>
                        </div>
                        <div className="inquiryboard-reply-content">
                          {reply.content}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="inquiryboard-no-replies">
                    아직 답변이 없습니다.
                  </div>
                )}

                {/* 답변 작성 폼 */}
                <div className="inquiryboard-reply-form">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="답변을 입력하세요..."
                    className="inquiryboard-reply-textarea"
                    rows="3"
                  />
                  <button 
                    onClick={addReply}
                    className="inquiryboard-reply-submit"
                    disabled={!replyText.trim()}
                  >
                    답변 등록
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Question;