import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Bookmark, Clock, Search, Filter, Star, TrendingUp, Thermometer, Zap, X, BarChart3, Download, Activity, ArrowUp, ArrowDown } from 'lucide-react';
import axios from 'axios';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import RecordModal from './RecordModal';
import PDFGenerator from './PDFGenerator';
import '../Laboratory_style/Record.css';

const Record = () => {
  const [activeTab, setActiveTab] = useState('bookmarks');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set());
  const [recentRecords, setRecentRecords] = useState([]);
  const [bookmarkedRecords, setBookmarkedRecords] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'descending' });
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bookmarkTrigger, setBookmarkTrigger] = useState(0);
  const [userInfo, setUserInfo] = useState(null);
  const chartsContainerRef = useRef(null);

  // PDF 생성 함수 호출 전에 추가
const generatePDF = async () => {
  setIsGeneratingPDF(true);
  
  try {
    // 차트가 렌더링될 시간을 충분히 기다림
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 차트 컨테이너 확인
    const chartsContainer = chartsContainerRef?.current;
    if (chartsContainer) {
      // 차트 요소들이 실제로 렌더링되었는지 확인
      const svgElements = chartsContainer.querySelectorAll('svg');
      const canvasElements = chartsContainer.querySelectorAll('canvas');
      
      console.log('SVG 요소 수:', svgElements.length);
      console.log('Canvas 요소 수:', canvasElements.length);
      
      if (svgElements.length === 0 && canvasElements.length === 0) {
        alert('차트가 아직 로드되지 않았습니다. 잠시 후 다시 시도해주세요.');
        setIsGeneratingPDF(false);
        return;
      }
    }
    
    await PDFGenerator.generatePDF({
      userInfo,
      inputValues: selectedRecord?.mechanicalProperties || {},
      analysisResult: null,
      tableData: [],
      compositionData: null,
      treatmentData: null,
      chartsContainerRef // 이 ref가 실제 차트 컨테이너를 가리키는지 확인
    });
    
  } catch (error) {
    console.error('PDF 생성 실패:', error);
    alert('PDF 생성에 실패했습니다.');
  } finally {
    setIsGeneratingPDF(false);
  }
};


  // 사용자 정보 가져오기
  useEffect(() => {
    const getUserInfo = () => {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          setUserInfo({
            user_id: user.user_id,
            userId: user.user_id,
            user_name: user.user_name || user.userName || `User_${user.user_id}`,
            user_type: user.user_type || user.userType || 'N/A',
            userType: user.user_type || user.userType || 'N/A'
          });
        } catch (error) {
          console.error('사용자 정보 파싱 실패:', error);
        }
      }
    };
    
    getUserInfo();
  }, []);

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

  // 데이터 가져오기 - 새로운 API 구조 사용
  useEffect(() => {
    const userStr = localStorage.getItem("user");
    const token = localStorage.getItem('jwt_token');
    if (!userStr || !token) return;

    try {
      const user = JSON.parse(userStr);
      const userId = user.user_id;
      const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

      axios.post("http://localhost:8087/web/record/bookmarkRecord", {
        user_id: userId
      }, authHeaders)
      .then(bookmarkRes => {
        const bookmarkedList = bookmarkRes.data || [];
        const bookmarkedSet = new Set(bookmarkedList.map(b => b.strength_idx));
        setBookmarkedIds(bookmarkedSet);

        axios.post("http://localhost:8087/web/record/record", {
          user_id: userId
        }, authHeaders)
        .then(res => {
          const allRecords = res.data || [];

          const transformed = allRecords.map((record, idx) => {
            const isBookmarked = bookmarkedSet.has(record.strength_idx);

            const alloyElements = [
              { key: 'si', name: 'Si' },
              { key: 'cu', name: 'Cu' },
              { key: 'mg', name: 'Mg' },
              { key: 'fe', name: 'Fe' },
              { key: 'mn', name: 'Mn' },
              { key: 'zn', name: 'Zn' },
              { key: 'ti', name: 'Ti' },
              { key: 'ni', name: 'Ni' },
              { key: 'sc', name: 'Sc' },
              { key: 'zr', name: 'Zr' },
              { key: 'ce', name: 'Ce' },
              { key: 'sr', name: 'Sr' }
            ];

            let compositionString = 'Al';
            alloyElements.forEach(el => {
                if (record[el.key] && parseFloat(record[el.key]) > 0) {
                    compositionString += `-${parseFloat(record[el.key]).toFixed(2)}${el.name}`;
                }
            });
            
            return {
              id: record.strength_idx,
              strength_idx: record.strength_idx,
              title: compositionString,
              date: record.created_at ? new Date(record.created_at).toISOString().split('T')[0] : 'N/A',
              temperature: record.aging_temperature ? `${record.aging_temperature}°C` : '-',
              duration: record.aging_time ? `${record.aging_time}시간` : '-',
              aiScore: Math.round(record.r2_score * 100),
              result: '완료',
              composition: compositionString,
              hardness: `${Math.round(record.hardness_result)} HV`,
              tags: ['자동생성'],
              casting: record.casting || '기본',
              solution: record.first_temperature,
              aging1: record.second_temperature || 'X',
              aging2: record.second_time || 'X',
              aging3: record.aging_temperature,
              bookmark: isBookmarked ? 1 : 0,
              detailData: {
                compositionChart: {
                  Al: record.al || 0,
                  Si: record.si || 0,
                  Cu: record.cu || 0,
                  Mg: record.mg || 0,
                  Fe: record.fe || 0,
                  Mn: record.mn || 0,
                  Others: (
                    (record.sc || 0) + (record.zr || 0) + (record.ni || 0) +
                    (record.zn || 0) + (record.ti || 0) + (record.ce || 0) + (record.sr || 0)
                  )
                },
                transmissionData: [{
                  temp: `${record.aging_temperature}°C`,
                  solution: Number(record.first_time),
                  aging1: Number(record.second_time),
                  aging2: Number(record.aging_time)
                }]
              },
              mechanicalProperties: {
                tensileStrength: record.ultimate_tensile_strength_result,
                yieldStrength: record.yield_strength_result,
                hardness: record.hardness_result,
                elongation: record.elongation_result
              }
            };
          });

          const bookmarked = transformed.filter(record => record.bookmark === 1);
          setBookmarkedRecords(bookmarked);
          setRecentRecords(transformed);
        })
        .catch(err => {
          console.error("❌전체 기록 요청 실패:", err);
        });
      })
      .catch(err => {
        console.error("❌북마크 리스트 요청 실패:", err);
      });

    } catch (err) {
      console.error("JSON 파싱 실패:", err);
    }
  }, [bookmarkTrigger]);

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return null;
    }
    if (sortConfig.direction === 'ascending') {
      return <ArrowUp size={16} style={{ verticalAlign: 'middle', marginLeft: '4px' }} />;
    }
    return <ArrowDown size={16} style={{ verticalAlign: 'middle', marginLeft: '4px' }} />;
  };

  const sortedRecords = useMemo(() => {
    const recordsToSort = activeTab === 'bookmarks' ? bookmarkedRecords : recentRecords;
    const sortableRecords = [...recordsToSort];
    
    if (sortConfig.key) {
      sortableRecords.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        if (sortConfig.key === 'id') {
          const idA = parseInt(String(aValue).replace(/[^0-9]/g, ''), 10);
          const idB = parseInt(String(bValue).replace(/[^0-9]/g, ''), 10);
          aValue = isNaN(idA) ? 0 : idA;
          bValue = isNaN(idB) ? 0 : idB;
        }

        if (sortConfig.key === 'date') {
          const dateA = new Date(aValue);
          const dateB = new Date(bValue);
          if (!isNaN(dateA) && !isNaN(dateB)) {
            aValue = dateA;
            bValue = dateB;
          } else {
            return 0;
          }
        }

        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableRecords;
  }, [activeTab, bookmarkedRecords, recentRecords, sortConfig]);

  const getScoreColor = (score) => {
    if (score >= 90) return 'record-score-excellent';
    if (score >= 80) return 'record-score-good';
    if (score >= 70) return 'record-score-fair';
    return 'record-score-poor';
  };

  const filteredRecords = (records) => {
    const start = startDate ? new Date(startDate) : null;
    if (start) start.setHours(0, 0, 0, 0);
    const end = endDate ? new Date(endDate) : null;
    if (end) end.setHours(23, 59, 59, 999);

    return records.filter(record => {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery ||
        String(record.id).toLowerCase().includes(searchLower) ||
        record.title.toLowerCase().includes(searchLower) ||
        record.composition.toLowerCase().includes(searchLower) ||
        (record.tags && record.tags.some(tag => tag.toLowerCase().includes(searchLower)));

      if (!record.date || record.date === 'N/A') {
        return matchesSearch && !start && !end;
      }
      
      const recordDate = new Date(record.date);
      if (isNaN(recordDate.getTime())) {
        return matchesSearch && !start && !end;
      }

      const matchesDate =
        (!start || recordDate >= start) &&
        (!end || recordDate <= end);

      return matchesSearch && matchesDate;
    });
  };

  const openModal = (record) => {
    setSelectedRecord(record);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRecord(null);
  };

  const toggleBookmark = (e, strengthIdx) => {
    e.stopPropagation();

    // 1. 북마크 UI 상태 먼저 토글
    setBookmarkedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(strengthIdx)) {
        newSet.delete(strengthIdx);
      } else {
        newSet.add(strengthIdx);
      }
      return newSet;
    });

    // 2. record 찾기
    const targetRecord = recentRecords.find(rec => rec.strength_idx === strengthIdx);
    if (!targetRecord) {
      alert("❌ 해당 strength_idx에 맞는 record를 recentRecords에서 찾을 수 없습니다.");
      return;
    }

    // 3. user_id 가져오기
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const userId = user.user_id;
      const token = localStorage.getItem('jwt_token');
      const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

      // 4. axios로 Spring에 POST 요청
      axios.post("http://localhost:8087/web/record/bookmark", {
        user_id: userId,
        strength_idx: strengthIdx
      }, authHeaders)
      .then(res => {
        setBookmarkTrigger(prev => prev + 1);
      })
      .catch(err => {
        alert("❌ 북마크 요청 실패");
      });

    } catch (err) {
      alert("❌ user 정보 파싱 실패");
    }
  };

  return (
    <div className="record-container">
      <div className="record-header">
        <div className="record-title-section">
          <h1 className="record-main-title">실험 기록</h1>
          <p className="record-subtitle">AI 기반 AL합금 열처리 실험 데이터</p>
        </div>
      </div>

      <div className="record-tabs-and-search-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="record-tabs">
          <button
            className={`record-tab ${activeTab === 'bookmarks' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookmarks')}
          >
            <Bookmark size={18} />
            북마크 ({bookmarkedRecords.length})
          </button>
          <button
            className={`record-tab ${activeTab === 'recent' ? 'active' : ''}`}
            onClick={() => setActiveTab('recent')}
          >
            <Clock size={18} />
            최근 기록 ({recentRecords.length})
          </button>
        </div>
        <div className="record-controls" style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="record-search" style={{ position: 'relative', display: 'flex', alignItems: 'center', flexGrow: 1, minWidth: '250px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', color: '#999' }} />
            <input
              type="text"
              placeholder="ID, 합금으로 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                padding: '10px 10px 10px 40px',
                borderRadius: '20px',
                border: '1px solid #ddd',
                width: '100%'
              }}
            />
          </div>
          <div className="date-range-filter" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input 
              type="date" 
              value={startDate} 
              onChange={e => setStartDate(e.target.value)}
              style={{ padding: '8px', borderRadius: '8px', border: '1px solid #ddd' }}
            />
            <span>~</span>
            <input 
              type="date" 
              value={endDate} 
              onChange={e => setEndDate(e.target.value)}
              style={{ padding: '8px', borderRadius: '8px', border: '1px solid #ddd' }}
            />
          </div>
        </div>
      </div>

      <div className="record-content">
        <div className="record-card">
          <div className="record-card-header">
            <div className="record-card-title-section">
              <Activity className="record-card-icon" size={20} />
              <h2 className="record-card-title">
                {selectedRecord ? `${selectedRecord.id} - 실험 기록` : '실험 기록'}
              </h2>
            </div>
            <div className="record-card-meta">
              {selectedRecord ? (
                <span className="record-card-date">
                  {selectedRecord.id} 선택됨
                </span>
              ) : (
                <span className="record-card-composition">
                  실험을 클릭하여 상세 데이터 보기
                </span>
              )}
            </div>
          </div>
          <div className="record-card-content">
            <div className="record-parameters">
              <table className="record-table">
                <thead>
                  <tr>
                    <th onClick={() => requestSort('id')} style={{cursor: 'pointer'}}>실험 ID {getSortIcon('id')}</th>
                    <th>합금</th>
                    <th onClick={() => requestSort('date')} style={{cursor: 'pointer'}}>날짜 {getSortIcon('date')}</th>
                    <th>상태</th>
                    <th>북마크</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords(sortedRecords).map((record) => (
                    <tr 
                      key={record.id} 
                      className={`record-parameter ${selectedRecord?.id === record.id ? 'selected' : ''}`}
                      onClick={() => openModal(record)}
                    >
                      <td className="record-parameter-label">
                        <span className="record-parameter-value">
                          {record.id}
                        </span>
                      </td>
                      <td>{record.title}</td>
                      <td>{record.date}</td>
                      <td>
                        <span className="record-parameter-value">완료</span>
                      </td>
                      <td>
                        <Bookmark 
                          className={`record-bookmark ${bookmarkedIds.has(record.strength_idx) ? 'active' : ''}`} 
                          size={16} 
                          onClick={(e) => toggleBookmark(e, record.strength_idx)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {((activeTab === 'bookmarks' && filteredRecords(bookmarkedRecords).length === 0) ||
        (activeTab === 'recent' && filteredRecords(recentRecords).length === 0)) && (
        <div className="record-empty-state">
          <div className="record-empty-icon">
            <Search size={48} />
          </div>
          <h3>검색 결과가 없습니다</h3>
          <p>다른 키워드로 검색해보세요</p>
        </div>
      )}

      <RecordModal 
        record={selectedRecord} 
        isOpen={isModalOpen} 
        onClose={closeModal}
        isGeneratingPDF={isGeneratingPDF}
        setIsGeneratingPDF={setIsGeneratingPDF}
        getColorForElement={getColorForElement}
        userInfo={userInfo}
      />
    </div>
  );
};

export default Record;
