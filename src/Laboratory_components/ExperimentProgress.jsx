import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const ExperimentProgress = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // URL 파라미터나 state에서 실험 ID 받기
  const experimentId = location.state?.experimentId || 
                      new URLSearchParams(location.search).get('id');

  const [progressStep, setProgressStep] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  // 실험 진행 상황 폴링
  useEffect(() => {
    if (!experimentId) return;

    const pollProgress = setInterval(async () => {
      try {
        const response = await api.get(`/experiment/status/${experimentId}`);
        const { status, progress, result } = response.data;
        
        setProgressStep(progress);
        
        if (status === 'completed') {
          setIsCompleted(true);
          setAnalysisResult(result);
          clearInterval(pollProgress);
        }
      } catch (error) {
        console.error('진행 상황 확인 중 오류:', error);
      }
    }, 2000); // 2초마다 확인

    return () => clearInterval(pollProgress);
  }, [experimentId]);

  const handleGoToResults = () => {
    navigate('/laboratory/results', { 
      state: { 
        experimentId, 
        analysisResult 
      } 
    });
  };

  const handleBackToLab = () => {
    navigate('/laboratory');
  };

  return (
    <div className="experiment-progress-container">
      <div className="progress-header">
        <h1>🧪 실험 진행 상황</h1>
        <p>실험 ID: {experimentId}</p>
      </div>

      <div className="progress-content">
        {!isCompleted ? (
          <div className="analysis-progress">
            <h3>🔄 AL합금 분석 진행중</h3>
            <p>다른 페이지를 자유롭게 이용하셔도 됩니다!</p>
            
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${(progressStep / 4) * 100}%` }}
              />
            </div>
            
            <div className="progress-steps">
              {['입력 검증', '데이터 전송', 'AI 분석', '결과 생성'].map((label, idx) => (
                <div key={idx} className={`progress-step ${progressStep >= idx + 1 ? 'active' : ''}`}>
                  <div className="step-icon">{idx + 1}</div>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            
            <p>현재 진행률: {Math.round((progressStep / 4) * 100)}%</p>
          </div>
        ) : (
          <div className="completion-message">
            <h3>✅ 분석 완료!</h3>
            <p>실험이 성공적으로 완료되었습니다.</p>
            <button className="view-results-btn" onClick={handleGoToResults}>
              결과 보기
            </button>
          </div>
        )}
      </div>

      <div className="navigation-buttons">
        <button className="back-btn" onClick={handleBackToLab}>
          실험실로 돌아가기
        </button>
      </div>
    </div>
  );
};

export default ExperimentProgress;