import React from 'react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import PDFGenerator from './PDFGenerator';

const AnalysisResult = ({
  userInfo,
  inputValues,
  analysisResult,
  tableData,
  compositionData,
  treatmentData,
  onExportPDF,
  onReset,
  chartsContainerRef
}) => {
  
  // 원소별 색상 매핑 함수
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

  return (
    <>
      <div className="analysis-section">
        <h3 className="section-title">합금 조성 및 열처리 조건</h3>
        <div className="table-container">
          <table className="composition-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>조성</th>
                <th>용체화1차</th>
                <th>용체화2차</th>
                <th>시효경화처리</th>
              </tr>
            </thead>
            <tbody>
              {tableData.map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.composition}</td>
                  <td>{row.casting}</td>
                  <td>{row.solution2}</td>
                  <td>{row.aging}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="charts-section" ref={chartsContainerRef}>
        <div className="chart-container">
          <h4 className="chart-title">합금 조성비</h4>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={compositionData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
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
          <div className="chart-legend" style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
            {compositionData.map((item, index) => (
              <div key={index} className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <div
                  className="legend-color"
                  style={{ 
                    backgroundColor: item.color,
                    width: '12px',
                    height: '12px',
                    borderRadius: '2px'
                  }}
                ></div>
                <span style={{ fontSize: '12px' }}>{item.name}: {item.value}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-container">
          <h4 className="chart-title">실험 조건</h4>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={treatmentData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={80}
                fontSize={10}
              />
              <YAxis label={{ value: '실험 조건', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend 
                layout="horizontal"
                verticalAlign="bottom"
                align="center"
                wrapperStyle={{ paddingTop: '10px' }}
              />
              <Bar dataKey="melt1" fill="#4CAF50" name="용체화1차" />
              <Bar dataKey="melt2" fill="#2196F3" name="시간" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
};

export default AnalysisResult; 