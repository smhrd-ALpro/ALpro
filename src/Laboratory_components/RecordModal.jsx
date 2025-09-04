import React from 'react';
import { Download, X } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import PDFGenerator from './PDFGenerator';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
  BarChart, CartesianGrid, XAxis, YAxis, Legend, Bar
} from 'recharts';

// 이 파일은 Record.jsx로부터 분리된 모달 컴포넌트입니다.

const RecordModal = ({ 
  record, 
  isOpen, 
  onClose, 
  isGeneratingPDF, 
  setIsGeneratingPDF,
  getColorForElement,
  userInfo 
}) => {
  
  // 차트 데이터 변환 함수
  const getCompositionData = (compositionChart) => {
    if (!compositionChart) return [];
    return Object.entries(compositionChart).map(([name, value]) => ({
      name,
      value,
      color: getColorForElement(name)
    })).filter(item => item.value > 0);
  };

  const getTreatmentData = (record) => {
    if (!record) return [];
    
    // 표와 동일한 데이터 필드 사용
    const solutionTemp = Number(record.solution) || 0;
    const solutionTime = Number(record.aging1) || 0;
    const aging2Temp = Number(record.aging2) || 0;
    const aging2Time = Number(record.aging3) || 0;
    const aging3Temp = Number(record.aging4) || 0;
    const aging3Time = Number(record.aging5) || 0;
    
    return [
      {
        name: '용체화1차',
        melt1: solutionTemp,
        melt2: solutionTime
      },
      {
        name: '용체화2차',
        melt1: aging2Temp,
        melt2: aging2Time
      },
      {
        name: '시효경화처리',
        melt1: aging3Temp,
        melt2: aging3Time
      }
    ];
  };

  const generatePDF = async () => {
    try {
      setIsGeneratingPDF(true);
      
      // PDFGenerator 사용
      await PDFGenerator.generatePDF({
        userInfo: userInfo || {
          user_name: record.userName || record.user_id || 'SampleUser',
          user_type: record.userType || record.user_type || 'N/A'
        },
        inputValues: {
          ultimateTensileStrength: record.mechanicalProperties?.tensileStrength ? Number(record.mechanicalProperties.tensileStrength).toFixed(2) : '0',
          yieldStrength: record.mechanicalProperties?.yieldStrength ? Number(record.mechanicalProperties.yieldStrength).toFixed(2) : '0',
          hardness: record.mechanicalProperties?.hardness ? Number(record.mechanicalProperties.hardness).toFixed(2) : '0',
          elongation: record.mechanicalProperties?.elongation ? Number(record.mechanicalProperties.elongation).toFixed(2) : '0'
        },
        analysisResult: {
          predictionIdx: record.id || 'N/A',
          status: record.result || '완료',
          confidence: record.aiScore || 'N/A'
        },
        tableData: [{
          id: 1,
          composition: record.composition || '0',
          casting: `${record.solution || 0}°C/${record.aging1 || 0}h`,
          solution1: `${record.aging2 || 0}°C/${record.aging3 || 0}h`,
          aging: `${record.aging4 || 0}°C/${record.aging5 || 0}h`
        }],
        compositionData: getCompositionData(record.detailData?.compositionChart),
        treatmentData: getTreatmentData(record),
        chartsContainerRef: document.getElementById('modal-content')
      });

    } catch (error) {
      console.error('PDF 생성 중 오류:', error);
      alert('PDF 생성 중 오류가 발생했습니다.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };
  
  if (!isOpen || !record) return null;

  const compositionData = getCompositionData(record.detailData?.compositionChart);
  const treatmentData = getTreatmentData(record);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div id="modal-content" className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{record.title}</h2>
            {record.created_at && (
              <p style={{ fontSize: '12px', color: '#888', margin: '4px 0 0' }}>
                분석일: {new Date(record.created_at).toLocaleDateString('ko-KR')}
              </p>
            )}
          </div>
          <div className="modal-actions">
            <button 
              className="modal-pdf-btn" 
              onClick={generatePDF}
              disabled={isGeneratingPDF}
            >
              {isGeneratingPDF ? (
                <>
                  <div className="pdf-loading-spinner"></div>
                  PDF 생성 중...
                </>
              ) : (
                <>
                  <Download size={20} />
                  PDF 저장
                </>
              )}
            </button>
            <button className="modal-close-btn" onClick={onClose}>
              <X size={24} />
            </button>
          </div>
        </div>
        
        <div className="modal-body">
          <div className="modal-section">
            <h3 className="modal-section-title">AL 열처리 실험</h3>
            <table className="modal-table">
              <thead>
                <tr>
                  <th>인장강도</th>
                  <th>항복강도</th>
                  <th>경도</th>
                  <th>연신율</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{record.mechanicalProperties?.tensileStrength ? Number(record.mechanicalProperties.tensileStrength).toFixed(2) : '0'}</td>
                  <td>{record.mechanicalProperties?.yieldStrength ? Number(record.mechanicalProperties.yieldStrength).toFixed(2) : '0'}</td>
                  <td>{record.mechanicalProperties?.hardness ? Number(record.mechanicalProperties.hardness).toFixed(2) : '0'}</td>
                  <td>{record.mechanicalProperties?.elongation ? Number(record.mechanicalProperties.elongation).toFixed(2) : '0'}</td>
                </tr>
              </tbody>
            </table>
            <table className="modal-table">
              <thead>
                <tr>
                  <th>합금 조성</th>
                  <th>용체화1차</th>
                  <th>용체화2차</th>
                  <th>시효경화처리</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{record.composition || '0'}</td>
                  <td>{record.solution || 0}°C/{record.aging1 || 0}h</td>
                  <td>{record.aging2 || 0}°C/{record.aging3 || 0}h</td>
                  <td>{record.aging4 || 0}°C/{record.aging5 || 0}h</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="modal-chart-row">
            <div className="record-modal-section modal-chart-section">
              <h3 className="modal-section-title">합금 조성비</h3>
              <div className="composition-chart">
                {compositionData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie
                        data={compositionData}
                        cx="50%"
                        cy="50%"
                        innerRadius={35}
                        outerRadius={70}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {compositionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value}%`, '조성비']} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <p>차트 데이터가 없습니다.</p>}
                <div className="chart-legend">
                  {compositionData.map((item, index) => (
                    <div key={index} className="legend-item">
                      <div
                        className="legend-color"
                        style={{ backgroundColor: item.color }}
                      ></div>
                      <span>{item.name}: {item.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="record-modal-section modal-chart-section">
              <h3 className="modal-section-title">실험 조건</h3>
              <div className="transmission-chart">
                {treatmentData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={treatmentData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis
                        dataKey="name"
                        angle={-45}
                        textAnchor="end"
                        height={40}
                        fontSize={8}
                        stroke="#6b7280"
                        interval={0}
                      />
                      <YAxis
                        stroke="#6b7280"
                        fontSize={8}
                        label={{
                          value: '온도(°C)/시간(h)',
                          angle: -90,
                          position: 'insideLeft',
                          fontSize: 8,
                          fill: '#6b7280',
                          dy: 30
                        }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px'
                        }}
                        formatter={(value, name) => {
                          if (name === '온도') return [value + '°C', name];
                          if (name === '시간') return [value + 'h', name];
                          return [value, name];
                        }}
                      />
                      <Legend
                        layout="horizontal"
                        verticalAlign="bottom"
                        align="center"
                        wrapperStyle={{ paddingTop: '6px', fontSize: '8px' }}
                      />
                      <Bar dataKey="melt1" fill="#4CAF50" name="온도" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="melt2" fill="#2196F3" name="시간" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <p>차트 데이터가 없습니다.</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecordModal; 