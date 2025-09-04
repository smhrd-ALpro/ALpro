import React, { useState, useEffect } from 'react';
import '../my_style/BusinessAdmin.css';
import axios from 'axios';

const BusinessAdmin = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedBusiness, setSelectedBusiness] = useState('');
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingEmployees, setEditingEmployees] = useState({});
  const [filterType, setFilterType] = useState('all'); // 'all' 또는 'pending'
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showExperimentModal, setShowExperimentModal] = useState(false);
  const [experimentData, setExperimentData] = useState(null);
  const [weeklyEfficiency, setWeeklyEfficiency] = useState(null);

  // 등록코드 발급 관련 상태
  const [deptList, setDeptList] = useState([]);
  const [showDeptList, setShowDeptList] = useState(false);
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  const [registerLoading, setRegisterLoading] = useState(false);

  // 회사 정보(사업자) 불러오기 상태
  const [companyInfo, setCompanyInfo] = useState(null);
  const [showQuit, setShowQuit] = useState(false);   // 퇴사자 표시 여부



  // 사업자번호 로컬 스토리지에서 가져오기
  const [busiNum, setBusiNum] = useState('');
  const [showDeptManagementModal, setShowDeptManagementModal] = useState(false);
  const [newDept, setNewDept] = useState('');
  const token = localStorage.getItem('token');
  useEffect(() => { // 직원 목록 조회 및 수정 
    const companyStr = localStorage.getItem('user');
    if (companyStr) {
      try {
        const company = JSON.parse(companyStr);
        setBusiNum(company.busi_num);
        setCompanyInfo({               
        busi_name: company.busi_name,
        busi_num: company.busi_num
         });
      } catch {}
    }
  }, []);
  // 직원 목록 조회 (DB에서 불러오기)
  const fetchEmployeeList = async () => {
    if (!busiNum) return;

    try {
      const res = await axios.get('http://localhost:8087/web/controller/api/user/list', {
        params: { busi_num: busiNum },
          headers: {
    Authorization: `Bearer ${localStorage.getItem('jwt_token')}`  // 또는 세션 방식이면 생략
    },
    withCredentials: true 
      });
      console.log("직원 원본 목록:", res.data); // 👈 여기 추가
       const mapped = res.data.map(emp => ({
      ...emp,
      workStatus: emp.workStatus,       //  여기서 null 방지
      userId: emp.user_id,
      userName: emp.user_name,
      deptIdx: emp.dept_idx,
      busiNum: emp.busi_num,
      createdAt: emp.created_at,
      updatedAt: emp.updated_at,
    }));

    setEmployees(mapped); //  변환된 값으로 저장
    } catch (err) {
      console.error("❌ 직원 목록 불러오기 실패:", err);
      
      
    }
  };

  // 부서 목록 가져오기
 const fetchDeptList = async () => {
  if (!busiNum) {
    console.warn('❗ 사업자번호가 없습니다.');
    return;
  }

  try {
    const res = await axios.get('http://localhost:8087/web/controller/api/department/list', {
      params: { busi_num: busiNum }
    });
    console.log('✅ 부서 목록 받아옴:', res.data);
    setDeptList(res.data);
  } catch (err) {
    console.error('❌ 부서 목록 가져오기 실패:', err);
  }
};


  // 직책 옵션들
  const positionOptions = [
    '개발팀장', '프론트엔드 개발자', '백엔드 개발자', '풀스택 개발자',
    '디자이너', 'UI/UX 디자이너', '마케터', '세일즈', '매니저', '인턴'
  ];

 //  DB에서 부서명 기반으로 동적 옵션 구성
const departmentOptions = deptList.map(dept => dept.deptName || dept.dept_name);

//  사업자번호 감지 시 직원 + 부서 목록 자동 로딩
useEffect(() => {
  if (busiNum) {
    fetchEmployeeList();  // 직원 목록
    fetchDeptList();      // 부서 목록
    setSelectedBusiness(busiNum);
  }
}, [busiNum]);

useEffect(() => {
  if (showDeptList && busiNum) {
    fetchDeptList();
  }
}, [showDeptList, busiNum]);


 //  직원 정보 저장 로직 추가
  const handleSaveChanges = async () => {
  try {
    const updates = Object.entries(editingEmployees).map(([user_id, fields]) => ({
      user_id,
      position: fields.position,
      workStatus: fields.workStatus?.toUpperCase(), // workStatus가 존재할 경우만 보내도록 처리
      department: fields.department,
      busi_num: busiNum
    }));

    await Promise.all(
      updates.map(update =>
        axios.put('http://localhost:8087/web/controller/api/user/update', update, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('jwt_token')}`,
            'Content-Type': 'application/json'
          }
        })
      )
    );

    alert('직원 정보가 수정되었습니다.');
    setIsEditMode(false);
    setEditingEmployees({});
    fetchEmployeeList(); // 다시 목록 불러오기
  } catch (err) {
    console.error("❌ 직원 정보 저장 실패:", err);
    alert("저장 중 오류 발생!");
  }
};


  

  // 등록코드 발급 처리
  const handleDeptRegister = () => {
  if (!newDeptName) return alert("부서명을 입력하세요.");
  if (!busiNum) return alert("사업자번호 정보가 없습니다(로그인 재시도).");
  //  중복 부서명 검사
  const isDuplicate = deptList.some(
    d => (d.deptName || d.dept_name) === newDeptName.trim()
  );
  if (isDuplicate) return alert("이미 등록된 부서명입니다.");

  setRegisterLoading(true);

  axios.post(
    'http://localhost:8087/web/controller/api/department/register',
    null,
    {
      params: {
        busi_num: busiNum,
        dept_name: newDeptName.trim()
      }
    }
  ).then(res => {
    alert('발급된 부서 등록번호: ' + res.data);
    setShowDeptModal(false);
    setNewDeptName('');
    fetchDeptList(); // 등록 후 목록 새로고침
  }).catch(() => {
    alert('발급 실패! 관리자에게 문의하세요.');
  }).finally(() => setRegisterLoading(false));
};

  // 기존 코드 그대로
  const handleStatusChange = (employeeId, newStatus) => {
    setEmployees(prev =>
      prev.map(emp =>
        emp.id === employeeId
          ? { ...emp, status: newStatus }
          : emp
      )
    );
  };

  //  수정 모드 토글
  const handleEditToggle = () => {
    if (isEditMode) {
      handleSaveChanges();
    }
    setIsEditMode(!isEditMode);
  };

  //  입력값 반영
  const handleEditChange = (userId, field, value) => {
    setEditingEmployees(prev => ({
      ...prev,
      [userId]: {
        ...prev[userId],
        [field]: value
      }
    }));
  };

  const getEditValue = (employee, field) => {
    return editingEmployees[employee.user_id]?.[field] ?? employee[field];
  };

  //  필터링 조건
  const filteredEmployees = employees.filter(emp => {
    if (!showQuit && emp.workStatus?.toLowerCase() === 'inactive')
    return false;

  if (filterType === 'pending' && emp.status !== 'pending') return false;
  const name = emp.user_name?.toLowerCase() || '';
  const email = emp.email?.toLowerCase() || '';
  const position = emp.position?.toLowerCase() || '';

  return (
    name.includes(searchTerm.toLowerCase()) ||
    email.includes(searchTerm.toLowerCase()) ||
    position.includes(searchTerm.toLowerCase())
  );
});

const getWorkStatusBadge = (workStatus) => {
  const normalized = workStatus?.toLowerCase(); // 대소문자 통일
  const workStatusMap = {
    active: { text: '재직중', class: 'business-work-status-active' },
    inactive: { text: '퇴사', class: 'business-work-status-inactive' }
  };
  return workStatusMap[normalized] || { text: '알 수 없음', class: 'business-work-status-unknown' };
  // normalized로 조회
};

  const selectedBusinessInfo = businesses.find(b => b.id === selectedBusiness);


  // 직원 행 클릭 핸들러 추가
  const handleEmployeeClick = async (employee) => {
    setSelectedEmployee(employee);
    setShowExperimentModal(true);
    
    try {
      // 실험 데이터 가져오기
      const response = await axios.get(`http://localhost:8087/web/controller/api/experiment/latest/${employee.id}`);
      setExperimentData(response.data);
      
      // 주간 효율성 데이터 가져오기
      const efficiencyResponse = await axios.get(`http://localhost:8087/web/controller/api/experiment/weekly-efficiency/${employee.id}`);
      setWeeklyEfficiency(efficiencyResponse.data);
    } catch (error) {
      console.error('실험 데이터를 가져오는데 실패했습니다:', error);
    }
  };

  return (
    <div className="business-admin-container">
      <div className="business-admin-header">
        <h1 className="business-admin-title">직원 가입자 관리</h1>
        <p className="business-admin-subtitle">직원 가입 신청을 관리하고 승인 상태를 확인하세요</p>
      </div>

      <div className="business-admin-controls" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div className="business-admin-business-selector">
          <label htmlFor="business-select" className="business-admin-label">
             {companyInfo ? `사업자 || ${companyInfo.busi_name} ${companyInfo.busi_num}` : '사업자 정보 로딩 중...'}
          </label>
        </div>

        <div className="business-admin-search" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <label htmlFor="search-input" className="business-admin-label" style={{ whiteSpace: 'nowrap' }}>직원 검색</label>
          <input
            id="search-input"
            type="text"
            placeholder="이름, 이메일, 직책으로 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="business-admin-search-input"
          />
        </div>
        {selectedBusiness && (
          <div className="business-admin-edit-control">
            <button
              onClick={() => {
                fetchDeptList();
                setShowDeptManagementModal(true);
              }}
              className="business-admin-btn business-admin-btn-edit"
            >
              부서 관리
            </button>
            {/* ───────── 추가: 퇴사자 토글 ───────── */}
            <button
              onClick={() => setShowQuit(prev => !prev)}
              className="business-admin-btn business-admin-btn-secondary"
            >
              {showQuit ? '퇴사자 숨기기' : '퇴사자 보기'}
            </button>
            <button
              onClick={handleEditToggle}
              className={`business-admin-btn ${isEditMode ? 'business-admin-btn-save' : 'business-admin-btn-edit'}`}
            >
              {isEditMode ? '저장' : '수정'}
            </button>
          </div>
        )}
      </div>

      <div className="business-admin-table-container">
        {selectedBusiness ? (
          <div className="business-admin-table-wrapper">
            <table className="business-admin-table">
              <thead>
                <tr>
                  <th>이름</th>
                  <th>직책</th>
                  <th>부서</th>
                  <th>재직상태</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.length > 0 ? (
                  filteredEmployees.map(employee => {
                     console.log('🧪 workStatus:', employee.workStatus); // 이 위치
                    const workStatusInfo = getWorkStatusBadge(employee.workStatus);
                    return (
                      <tr key={employee.user_id}>
                        <td onClick={() => handleEmployeeClick(employee)} style={{ cursor: 'pointer' }}>
                          {employee.user_name}
                        </td>
                        <td>
                          {isEditMode ? (
                            <select
                              value={getEditValue(employee, 'position') || ''}
                              onChange={(e) => handleEditChange(employee.user_id, 'position', e.target.value)}
                            >
                              {positionOptions.map(option => (
                                <option key={option} value={option}>{option}</option>
                              ))}
                            </select>
                          ) : (
                            employee.position
                          )}
                        </td>
                        <td>
                          {isEditMode ? (
                            <select
                              value={getEditValue(employee, 'department') || ''}
                              onChange={(e) => handleEditChange(employee.user_id, 'department', e.target.value)}
                            >
                              {departmentOptions.map(option => (
                                <option key={option} value={option}>{option}</option>
                              ))}
                            </select>
                          ) : (
                            employee.department
                          )}
                        </td>
                        <td>
                          {isEditMode ? (
                            <select
                              value={getEditValue(employee, 'workStatus') || ''}
                              onChange={(e) => handleEditChange(employee.user_id, 'workStatus', e.target.value)}
                            >
                              <option value="active">재직중</option>
                              <option value="inactive">퇴사</option>
                            </select>
                          ) : (
                            <span className={workStatusInfo.class}>
                              {workStatusInfo.text}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="4">등록된 직원이 없습니다.</td>
                  </tr>
                )}
          </tbody>

            </table>
          </div>
        ) : (
          <div className="business-admin-empty-state">
            <p>사업자를 선택하여 직원 목록을 확인하세요.</p>
          </div>
        )}
      </div>

      {/* 실험 상세 정보 모달 */}
      {showExperimentModal && selectedEmployee && (
        <div className="notification-modal-overlay">
          <div className="notification-modal" style={{ maxWidth: '800px' }}>
            <div className="notification-modal-header">
              <h3 className="notification-modal-title">
                {selectedEmployee.name}님의 실험 정보
              </h3>
              <button 
                className="notification-modal-close"
                onClick={() => {
                  setShowExperimentModal(false);
                  setSelectedEmployee(null);
                  setExperimentData(null);
                  setWeeklyEfficiency(null);
                }}
              >
                ×
              </button>
            </div>
            <div className="notification-modal-content">
              {/* 최근 실험 기록 */}
              <div className="modal-section">
                <h4 className="modal-section-title">최근 실험 기록</h4>
                {experimentData ? (
                  <div className="experiment-details">
                    <div className="mechanical-properties">
                      <h5>기계적 성질</h5>
                      <table className="modal-table">
                        <tbody>
                          <tr>
                            <th>인장강도</th>
                            <td>{experimentData.ultimateTensileStrengthResult} MPa</td>
                          </tr>
                          <tr>
                            <th>항복강도</th>
                            <td>{experimentData.yieldStrengthResult} MPa</td>
                          </tr>
                          <tr>
                            <th>경도</th>
                            <td>{experimentData.hardnessResult} HV</td>
                          </tr>
                          <tr>
                            <th>연신율</th>
                            <td>{experimentData.elongationResult} %</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <div className="experiment-conditions">
                      <h5>실험 조건</h5>
                      <table className="modal-table">
                        <tbody>
                          <tr>
                            <th>용체화 1차</th>
                            <td>{experimentData.firstTemperature}°C / {experimentData.firstTime}시간</td>
                          </tr>
                          <tr>
                            <th>용체화 2차</th>
                            <td>{experimentData.secondTemperature}°C / {experimentData.secondTime}시간</td>
                          </tr>
                          <tr>
                            <th>시효처리</th>
                            <td>{experimentData.agingTemperature}°C / {experimentData.agingTime}시간</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <p>최근 실험 기록이 없습니다.</p>
                )}
              </div>

              {/* 평균 효율성 */}
              <div className="modal-section">
                <h4 className="modal-section-title">평균 효율성</h4>
                {weeklyEfficiency ? (
                  <div className="efficiency-details">
                    <div className="efficiency-score">
                      <div className="efficiency-stat-icon efficiency">
                        <i className="fas fa-chart-line"></i>
                      </div>
                      <div className="efficiency-stat-content">
                        <span className="score-value">{weeklyEfficiency.averageEfficiency}%</span>
                        <span className="score-label">평균 효율성</span>
                      </div>
                    </div>
                    <div className="efficiency-score">
                      <div className="efficiency-stat-icon recent">
                        <i className="fas fa-flask"></i>
                      </div>
                      <div className="efficiency-stat-content">
                        <span className="score-value">{weeklyEfficiency.dailyEfficiency.length}</span>
                        <span className="score-label">이번 주 실험 수</span>
                      </div>
                    </div>
                    <div className="efficiency-trend">
                      <h5>주간 추이</h5>
                      <table className="modal-table">
                        <thead>
                          <tr>
                            <th>날짜</th>
                            <th>효율성</th>
                          </tr>
                        </thead>
                        <tbody>
                          {weeklyEfficiency.dailyEfficiency.map((day, index) => (
                            <tr key={index}>
                              <td>{day.date}</td>
                              <td>{day.efficiency}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <p>효율성 데이터가 없습니다.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 등록코드 목록 모달 */}
      {showDeptList && (
        <div className="notification-modal-overlay">
          <div className="notification-modal">
            <div className="notification-modal-header">
              <h3 className="notification-modal-title">등록코드 목록</h3>
            </div>
            <div className="notification-modal-content">
              <div className="position-list">
                <table className="position-table">
                  <thead>
                    <tr>
                      <th>부서명</th>
                      <th>등록번호</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deptList.length === 0 ? (
                      <tr>
                        <td colSpan="2" style={{ textAlign: 'center' }}>등록된 부서가 없습니다.</td>
                      </tr>
                    ) : (
                      deptList.map((dept, index) => (
                        <tr key={index}>
                          <td>{dept.deptName || dept.dept_name}</td>
                          <td>{dept.deptRegNum || dept.dept_reg_num}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="notification-modal-actions">
              <button
                className="notification-modal-btn notification-modal-btn-primary"
                onClick={() => setShowDeptList(false)}
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 등록코드 발급 모달 */}
      {showDeptModal && (
        <div className="notification-modal-overlay">
          <div className="notification-modal">
            <div className="notification-modal-header">
              <h3 className="notification-modal-title">부서 등록번호 발급</h3>
            </div>
            <div className="notification-modal-content">
              <div className="form-group">
                <input
                  type="text"
                  value={newDeptName}
                  onChange={e => setNewDeptName(e.target.value)}
                  placeholder="부서명 입력"
                  className="business-admin-search-input"
                  disabled={registerLoading}
                />
              </div>
            </div>
            <div className="notification-modal-actions">
              <button
                className="notification-modal-btn notification-modal-btn-secondary"
                onClick={() => setShowDeptModal(false)}
                disabled={registerLoading}
              >
                취소
              </button>
              <button
                className="notification-modal-btn notification-modal-btn-primary"
                onClick={handleDeptRegister}
                disabled={registerLoading}
              >
                {registerLoading ? "발급중..." : "발급"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 부서 관리 모달 */}
      {showDeptManagementModal && (
        <div className="notification-modal-overlay">
          <div className="notification-modal">
            <div className="notification-modal-header">
              <h3 className="notification-modal-title">부서 관리</h3>
              <button 
                className="notification-modal-close"
                onClick={() => {
                  setShowDeptManagementModal(false);
                  fetchDeptList();
                }}
              >
                ×
              </button>
            </div>
            <div className="notification-modal-content">
              {/* 등록코드 발급 섹션 */}
              <div className="modal-section">
                <h4 className="modal-section-title">부서 등록 & 등록코드 발급</h4>
                <div className="dept-register-form">
                  <div className="form-group">
                    <input
                      type="text"
                      value={newDeptName}
                      onChange={e => setNewDeptName(e.target.value)}
                      placeholder="부서명 입력"
                      className="business-admin-search-input"
                      disabled={registerLoading}
                    />
                    <button
                      onClick={handleDeptRegister}
                      className="notification-modal-btn notification-modal-btn-primary"
                      disabled={registerLoading}
                    >
                      {registerLoading ? "발급중..." : "발급"}
                    </button>
                  </div>
                </div>
              </div>

              {/* 등록코드 목록 섹션 */}
              <div className="modal-section">
                <h4 className="modal-section-title">등록코드 목록</h4>
                <div className="dept-list-container">
                  {deptList.length === 0 ? (
                    <div className="no-data-message">등록된 부서가 없습니다.</div>
                  ) : (
                    <table className="modal-table">
                      <thead>
                        <tr>
                          <th>부서명</th>
                          <th>등록번호</th>
                        </tr>
                      </thead>
                      <tbody>
                        {deptList.map((dept, index) => (
                          <tr key={index}>
                            <td>{dept.deptName || dept.dept_name}</td>
                            <td>{dept.deptRegNum || dept.dept_reg_num}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BusinessAdmin;