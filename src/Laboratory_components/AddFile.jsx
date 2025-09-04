import React, { useState } from 'react';
import '../Laboratory_style/AddFile.css';

const AddFile = () => {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showInfoModal, setShowInfoModal] = useState(false);

  // CSV 파일 유형 안내 정보
  const csvFileTypes = {
    analysis: {
      title: '분석 데이터',
      description: '합금 성분 분석을 위한 이미지나 데이터 파일',
      icon: '🔬',
      examples: ['성분분석.csv', '원소함량.csv', '스펙트럼데이터.csv']
    },
    casting: {
      title: '주조 데이터',
      description: '주조 과정의 온도, 압력 및 품질 데이터',
      icon: '🏭',
      examples: ['주조온도.csv', '압력데이터.csv', '냉각곡선.csv']
    },
    processing: {
      title: '가공 데이터',
      description: '용체화처리 및 시효경화처리 데이터',
      icon: '⚙️',
      examples: ['열처리.csv', '시효경화.csv', '가공조건.csv']
    },
    quality: {
      title: '품질 검사',
      description: '품질 검사 결과 및 보고서',
      icon: '✅',
      examples: ['품질검사.csv', '시험결과.csv', '검사성적서.csv']
    }
  };

  // 파일 업로드 핸들러
  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files);
    uploadFiles(files);
  };

  // 드래그 앤 드롭
  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('add-drag-over');
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('add-drag-over');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('add-drag-over');
    const files = Array.from(e.dataTransfer.files);
    uploadFiles(files);
  };

  // 파일 업로드 처리
  const uploadFiles = (files) => {
    const validFiles = files.filter(file => {
      const fileSize = file.size / 1024 / 1024; // MB
      const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
      const acceptedFormats = ['.csv', '.xlsx', '.xls'];
      const maxSize = 50; // MB
      
      if (!acceptedFormats.includes(fileExtension)) {
        alert(`${file.name}: CSV 또는 Excel 파일만 업로드 가능합니다.`);
        return false;
      }
      if (fileSize > maxSize) {
        alert(`${file.name}: 파일 크기가 ${maxSize}MB를 초과합니다.`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    // 업로드된 파일 추가
    const newFiles = validFiles.map(file => ({
      id: Date.now() + Math.random(),
      name: file.name,
      size: file.size,
      uploadDate: new Date(),
      status: 'completed'
    }));

    setUploadedFiles(prev => [...prev, ...newFiles]);
  };

  // 파일 삭제
  const handleDeleteFile = (fileId) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
  };

  // 파일 다운로드
  const handleDownloadFile = (file) => {
    alert(`${file.name} 파일을 다운로드합니다.`);
  };

  // 전체 파일 삭제
  const handleClearAll = () => {
    if (window.confirm('모든 파일을 삭제하시겠습니까?')) {
      setUploadedFiles([]);
    }
  };

  // 전체 파일 내보내기
  const handleExportAll = () => {
    if (uploadedFiles.length === 0) {
      alert('내보낼 파일이 없습니다.');
      return;
    }
    alert('모든 파일을 압축하여 다운로드합니다.');
  };

  // 파일 크기 포맷팅
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 날짜 포맷팅
  const formatDate = (date) => {
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="add-content">
      {/* Title Section */}
      <div className="add-title-section">
        <h1 className="add-title">Add File</h1>
        <p className="add-subtitle">합금 분석을 위한 데이터 파일을 업로드하세요</p>
        <button 
          className="add-info-btn"
          onClick={() => setShowInfoModal(true)}
        >
          ℹ️ 업로드 가능한 파일 안내
        </button>
      </div>

      {/* Upload Section */}
      <div className="add-upload-section">
        <div className="add-upload-card">
          <div 
            className="add-upload-area"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="add-upload-icon">📊</div>
            <h3>CSV/Excel 파일을 업로드하세요</h3>
            <p>합금 분석을 위한 데이터 파일을 업로드해주세요</p>
            <p className="add-upload-formats">
              지원 형식: CSV, XLSX, XLS
            </p>
            <p className="add-upload-size">
              최대 파일 크기: 50MB
            </p>
            
            <input 
              type="file" 
              id="file-upload" 
              className="add-file-input"
              onChange={handleFileUpload}
              accept=".csv,.xlsx,.xls"
              multiple
            />
            <label htmlFor="file-upload" className="add-upload-btn">
              파일 선택
            </label>
            <p className="add-drag-text">또는 파일을 여기로 드래그하세요</p>
          </div>
        </div>

        {/* Upload Progress */}
        {isUploading && (
          <div className="add-progress-section">
            <div className="add-progress-header">
              <div className="add-progress-icon">📤</div>
              <div>
                <h3>파일 업로드 중</h3>
                <p>파일을 서버에 업로드하고 있습니다...</p>
              </div>
            </div>
            <div className="add-progress-bar">
              <div 
                className="add-progress-fill"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <div className="add-progress-text">{uploadProgress}%</div>
          </div>
        )}
      </div>

      {/* File Management */}
      {uploadedFiles.length > 0 && (
        <div className="add-management-section">
          <div className="add-management-header">
            <h2 className="add-section-title">업로드된 파일</h2>
            <div className="add-management-actions">
              <button className="add-export-btn" onClick={handleExportAll}>
                📦 전체 내보내기
              </button>
              <button className="add-clear-btn" onClick={handleClearAll}>
                🗑️ 전체 삭제
              </button>
            </div>
          </div>

          <div className="add-file-list">
            {uploadedFiles.map((file) => (
              <div key={file.id} className="add-file-item">
                <div className="add-file-info">
                  <div className="add-file-icon">📄</div>
                  <div className="add-file-details">
                    <div className="add-file-name">{file.name}</div>
                    <div className="add-file-meta">
                      <span className="add-file-size">{formatFileSize(file.size)}</span>
                      <span className="add-file-date">{formatDate(file.uploadDate)}</span>
                    </div>
                  </div>
                </div>
                <div className="add-file-actions">
                  <button 
                    className="add-file-download"
                    onClick={() => handleDownloadFile(file)}
                  >
                    ⬇️
                  </button>
                  <button 
                    className="add-file-delete"
                    onClick={() => handleDeleteFile(file.id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Statistics */}
      {uploadedFiles.length > 0 && (
        <div className="add-statistics-section">
          <h2 className="add-section-title">업로드 통계</h2>
          <div className="add-stats-grid">
            <div className="add-stat-card">
              <div className="add-stat-icon">📁</div>
              <div className="add-stat-info">
                <div className="add-stat-value">{uploadedFiles.length}</div>
                <div className="add-stat-label">총 파일 수</div>
              </div>
            </div>
            <div className="add-stat-card">
              <div className="add-stat-icon">💾</div>
              <div className="add-stat-info">
                <div className="add-stat-value">
                  {formatFileSize(uploadedFiles.reduce((total, file) => total + file.size, 0))}
                </div>
                <div className="add-stat-label">총 파일 크기</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 파일 안내 모달 */}
      {showInfoModal && (
        <div className="add-modal-overlay" onClick={() => setShowInfoModal(false)}>
          <div className="add-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="add-modal-header">
              <h2>업로드 가능한 파일 안내</h2>
              <button 
                className="add-modal-close"
                onClick={() => setShowInfoModal(false)}
              >
                ✕
              </button>
            </div>
            
            <div className="add-modal-body">
              <p className="add-modal-description">
                다음과 같은 종류의 CSV/Excel 파일을 업로드할 수 있습니다:
              </p>
              
              <div className="add-file-types-grid">
                {Object.entries(csvFileTypes).map(([key, type]) => (
                  <div key={key} className="add-file-type-card">
                    <div className="add-file-type-header">
                      <div className="add-file-type-icon">{type.icon}</div>
                      <h3 className="add-file-type-title">{type.title}</h3>
                    </div>
                    <p className="add-file-type-description">{type.description}</p>
                    <div className="add-file-type-examples">
                      <strong>예시 파일명:</strong>
                      <ul>
                        {type.examples.map((example, index) => (
                          <li key={index}>{example}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="add-modal-note">
                <p><strong>지원 형식:</strong> CSV, XLSX, XLS</p>
                <p><strong>최대 파일 크기:</strong> 50MB</p>
                <p><strong>참고:</strong> 모든 종류의 데이터 파일을 하나의 업로드 영역에서 받습니다.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddFile;