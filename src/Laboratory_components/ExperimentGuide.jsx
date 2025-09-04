import React from 'react';
import '../Laboratory_style/ExperimentGuide.css';

const ExperimentGuide = () => {
  return (
    <div className="experiment-guide">
      <h2 className="guide-title">AL합금 실험 안내</h2>
      
      <div className="guide-section">
        <h3 className="guide-section-title">1. 실험 목적</h3>
        <p className="guide-text">본 실험은 알루미늄 합금의 기계적 성질을 분석하여 최적의 조성과 열처리 조건을 도출하는 것을 목적으로 합니다.</p>
        <div className="benefits">
          <div className="benefit-item">
            <span className="benefit-icon">🎯</span>
            <p className="guide-text">최적의 알루미늄 합금 조성 도출</p>
          </div>
          <div className="benefit-item">
            <span className="benefit-icon">⚡</span>
            <p className="guide-text">열처리 조건 최적화</p>
          </div>
          <div className="benefit-item">
            <span className="benefit-icon">📊</span>
            <p className="guide-text">기계적 성질 향상</p>
          </div>
        </div>
      </div>

      <div className="guide-section">
        <h3 className="guide-section-title">2. 실험 방법</h3>
        <div className="method-steps">
          <div className="step">
            <div className="step-number">1</div>
            <div className="step-content">
              <h4>기계적 성질 측정</h4>
              <p className="guide-text">인장강도, 항복강도, 경도, 연신율을 측정하여 입력합니다.</p>
            </div>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <div className="step-content">
              <h4>AI 분석</h4>
              <p className="guide-text">입력된 데이터를 바탕으로 AI가 최적의 합금 조성과 열처리 조건을 분석합니다.</p>
            </div>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <div className="step-content">
              <h4>결과 확인</h4>
              <p className="guide-text">분석 결과를 통해 도출된 합금 조성과 열처리 조건을 확인합니다.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="guide-section">
        <h3 className="guide-section-title">3. 주의사항</h3>
        <ul className="precautions">
          <li>모든 기계적 성질 값은 정확하게 측정하여 입력해야 합니다.</li>
          <li>측정 단위를 반드시 확인하세요 (MPa, HV, %).</li>
          <li>분석 결과는 참고용이며, 실제 적용 시 추가 검증이 필요할 수 있습니다.</li>
        </ul>
      </div>
    </div>
  );
};

export default ExperimentGuide; 