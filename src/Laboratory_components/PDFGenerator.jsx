import React from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import domtoimage from 'dom-to-image';

const PDFGenerator = {
  async generatePDF({
    userInfo,
    inputValues,
    analysisResult,
    tableData,
    compositionData,
    treatmentData,
    chartsContainerRef // 전체 차트 컨테이너의 ref
  }) {
    try {
      // 날짜 형식 설정
      const today = new Date().toLocaleDateString('ko-KR');
      
      // PDF 생성
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      const contentWidth = pageWidth - (margin * 2);

      // 각 섹션별로 별도의 캔버스 생성
      const sections = [];

      // 1. 헤더 섹션
      await this.addHeaderSection(sections, contentWidth, today, userInfo);

      // 2. 기계적 성질 섹션
      await this.addMechanicalSection(sections, contentWidth, inputValues);

      // 3. 합금 조성 및 열처리 섹션
      if (tableData && tableData.length > 0) {
        await this.addCompositionSection(sections, contentWidth, tableData);
      }

      // 4. 개선된 차트 캡처 - 가장 중요한 부분
      await this.captureChartsImproved(sections, chartsContainerRef, contentWidth);

      // 각 섹션을 PDF에 추가
      await this.addSectionsToPDF(pdf, sections, pageWidth, pageHeight, margin, contentWidth);

      // PDF 저장
      const fileName = `알루미늄_합금_분석_보고서_${today.replace(/\./g, '-')}.pdf`;
      pdf.save(fileName);

    } catch (error) {
      console.error('PDF 생성 중 오류:', error);
      throw new Error(`PDF 생성에 실패했습니다: ${error.message}`);
    }
  },

  // 헤더 섹션 추가
  async addHeaderSection(sections, contentWidth, today, userInfo) {
    const headerSection = document.createElement('div');
    headerSection.style.width = `${contentWidth * 3.78}px`;
    headerSection.style.backgroundColor = 'white';
    headerSection.style.padding = '20px';
    headerSection.style.fontFamily = 'Arial, sans-serif';
    headerSection.innerHTML = `
      <h1 style="text-align: center; font-size: 24px; margin-bottom: 20px; color: #333;">알루미늄 합금 분석 보고서</h1>
      <div style="margin-bottom: 20px; font-size: 14px; line-height: 1.5;">
        <p><strong>분석 날짜:</strong> ${today}</p>
        <p><strong>사용자:</strong> ${userInfo?.user_name || userInfo?.user_id || userInfo?.userId}</p>
        <p><strong>사용자 유형:</strong> ${userInfo?.user_type || userInfo?.userType || 'N/A'}</p>
      </div>
    `;
    document.body.appendChild(headerSection);
    const headerCanvas = await html2canvas(headerSection, {
      backgroundColor: 'white',
      scale: 2,
      useCORS: true,
      logging: false
    });
    sections.push(headerCanvas);
    document.body.removeChild(headerSection);
  },

  // 기계적 성질 섹션 추가
  async addMechanicalSection(sections, contentWidth, inputValues) {
    const mechanicalSection = document.createElement('div');
    mechanicalSection.style.width = `${contentWidth * 3.78}px`;
    mechanicalSection.style.backgroundColor = 'white';
    mechanicalSection.style.padding = '20px';
    mechanicalSection.style.fontFamily = 'Arial, sans-serif';
    mechanicalSection.innerHTML = `
      <h2 style="font-size: 18px; margin: 20px 0; color: #333;">1. 기계적 성질</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px; text-align: center;">
        <thead>
          <tr style="background-color: #f8f9fa;">
            <th style="border: 1px solid #dee2e6; padding: 5px;">인장강도(UTS, MPa)</th>
            <th style="border: 1px solid #dee2e6; padding: 5px;">항복강도(YS, MPa)</th>
            <th style="border: 1px solid #dee2e6; padding: 5px;">경도(Hardness, Hv)</th>
            <th style="border: 1px solid #dee2e6; padding: 5px;">연신율(EL, %)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #dee2e6; padding: 10px;">${inputValues.ultimateTensileStrength || 'N/A'}</td>
            <td style="border: 1px solid #dee2e6; padding: 10px;">${inputValues.yieldStrength || 'N/A'}</td>
            <td style="border: 1px solid #dee2e6; padding: 10px;">${inputValues.hardness || 'N/A'}</td>
            <td style="border: 1px solid #dee2e6; padding: 10px;">${inputValues.elongation || 'N/A'}</td>
          </tr>
        </tbody>
      </table>
    `;
    document.body.appendChild(mechanicalSection);
    const mechanicalCanvas = await html2canvas(mechanicalSection, {
      backgroundColor: 'white',
      scale: 2,
      useCORS: true,
      logging: false
    });
    sections.push(mechanicalCanvas);
    document.body.removeChild(mechanicalSection);
  },

  // 합금 조성 섹션 추가
  async addCompositionSection(sections, contentWidth, tableData) {
    if (!tableData || tableData.length === 0) return;

    const compositionSection = document.createElement('div');
    compositionSection.style.width = `${contentWidth * 3.78}px`;
    compositionSection.style.backgroundColor = 'white';
    compositionSection.style.padding = '20px';
    compositionSection.style.fontFamily = 'Arial, sans-serif';
    compositionSection.innerHTML = `
      <h2 style="font-size: 18px; margin: 20px 0; color: #333;">2. 실험조건</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px; text-align: center;">
        <thead>
          <tr style="background-color: #f8f9fa;">
            <th style="border: 1px solid #dee2e6; padding: 8px;">합금 조성</th>
            <th style="border: 1px solid #dee2e6; padding: 8px;">용체화1차</th>
            <th style="border: 1px solid #dee2e6; padding: 8px;">용체화2차</th>
            <th style="border: 1px solid #dee2e6; padding: 8px;">시효경화처리</th>
          </tr>
        </thead>
        <tbody>
          ${tableData.map((row, index) => `
            <tr ${index % 2 === 1 ? 'style="background-color: #f8f9fa;"' : ''}>
              <td style="border: 1px solid #dee2e6; padding: 8px;">${row.composition}</td>
              <td style="border: 1px solid #dee2e6; padding: 8px;">${row.casting}</td>
              <td style="border: 1px solid #dee2e6; padding: 8px;">${row.solution1}</td>
              <td style="border: 1px solid #dee2e6; padding: 8px;">${row.aging}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
    document.body.appendChild(compositionSection);
    const compositionCanvas = await html2canvas(compositionSection, {
      backgroundColor: 'white',
      scale: 2,
      useCORS: true,
      logging: false
    });
    sections.push(compositionCanvas);
    document.body.removeChild(compositionSection);
  },

  // 개선된 차트 캡처 - 핵심 개선 사항
  async captureChartsImproved(sections, chartsContainerRef, contentWidth) {
    try {

      const container = chartsContainerRef.current ?? chartsContainerRef;
      
      const headerDiv = document.createElement('div');
      headerDiv.style.width = `${contentWidth * 3.78}px`;
      headerDiv.style.padding = '20px';
      headerDiv.style.fontFamily = 'Arial, sans-serif';
      headerDiv.innerHTML = `<h2 style="font-size:18px; color:#333; margin:0 0 12px;">3. 분석 차트</h2>`;
      document.body.appendChild(headerDiv);
      const headerCanvas = await html2canvas(headerDiv, { backgroundColor: 'white', scale: 2, useCORS: true });
      sections.push(headerCanvas);
      document.body.removeChild(headerDiv);

      const chartNode = container.matches('.charts-section') ? container : container.querySelector('.modal-chart-row');
      if (chartNode) {
        const dataUrl = await domtoimage.toPng(chartNode, { bgcolor: 'white' });
        const img = new Image();
        await new Promise(res => {
          img.onload = res;
          img.src = dataUrl;
        });
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        canvas.getContext('2d').drawImage(img, 0, 0);
        sections.push(canvas);
        return;
      }


      console.log('=== 차트 캡처 프로세스 시작 ===');
      
      // 1. 기본 검증
      if (!chartsContainerRef || !chartsContainerRef.current) {
        console.warn('chartsContainerRef가 없거나 null입니다.');
        await this.addNoChartSection(sections, contentWidth);
        return;
      }

      const chartsContainer = chartsContainerRef.current;
      console.log('차트 컨테이너:', chartsContainer);
      console.log('컨테이너 크기:', {
        width: chartsContainer.clientWidth,
        height: chartsContainer.clientHeight,
        scrollWidth: chartsContainer.scrollWidth,
        scrollHeight: chartsContainer.scrollHeight
      });

      // 2. 다양한 방법으로 차트 요소 검색
      const chartElements = await this.findAllChartElements(chartsContainer);
      console.log('발견된 차트 요소 수:', chartElements.length);

      if (chartElements.length === 0) {
        console.log('차트 요소를 찾을 수 없음. 전체 컨테이너 정보:');
        console.log('- innerHTML 길이:', chartsContainer.innerHTML.length);
        console.log('- children 수:', chartsContainer.children.length);
        console.log('- 클래스명:', chartsContainer.className);
        console.log('- ID:', chartsContainer.id);
        
        // 전체 컨테이너 캡처 시도
        await this.captureFullContainerFallback(sections, chartsContainer, contentWidth);
        return;
      }

      // 3. 차트 요소들의 준비 상태 확인 및 대기
      await this.waitForChartsToBeReady(chartElements);

      // 4. 각 차트 개별 캡처
      let successfulCaptures = 0;
      for (let i = 0; i < chartElements.length; i++) {
        const success = await this.captureIndividualChart(sections, chartElements[i], contentWidth, i + 1);
        if (success) successfulCaptures++;
      }

      console.log(`차트 캡처 완료: ${successfulCaptures}/${chartElements.length}`);

      // 5. 캡처된 차트가 없으면 대체 방법 시도
      if (successfulCaptures === 0) {
        console.log('개별 차트 캡처 실패, 전체 컨테이너 캡처 시도');
        await this.captureFullContainerFallback(sections, chartsContainer, contentWidth);
      }

    } catch (error) {
      console.error('차트 캡처 중 예상치 못한 오류:', error);
      await this.addErrorSection(sections, contentWidth, error.message);
    }
  },

  // 모든 차트 요소 찾기 - 훨씬 더 포괄적
  async findAllChartElements(container) {
    const chartElements = new Set(); // 중복 방지를 위해 Set 사용
    
    // 1. 일반적인 차트 라이브러리 선택자들
    const commonSelectors = [
      'svg', 
      'canvas',
      '.recharts-wrapper',
      '.recharts-responsive-container',
      '.recharts-surface',
      '[class*="recharts"]',
      '[class*="chart"]',
      '[id*="chart"]',
      '.highcharts-container',
      '.plotly',
      '.c3',
      '.nvd3',
      '.d3-chart',
      '.chart-container',
      '.graph-container'
    ];

    // 2. 각 선택자로 요소 찾기
    for (const selector of commonSelectors) {
      try {
        const elements = container.querySelectorAll(selector);
        elements.forEach(el => {
          if (this.isValidChartElement(el)) {
            chartElements.add(el);
          }
        });
      } catch (e) {
        console.warn(`선택자 ${selector} 검색 중 오류:`, e);
      }
    }

    // 3. 모든 자식 요소 중에서 차트 같은 요소 찾기
    const allElements = container.querySelectorAll('*');
    allElements.forEach(el => {
      if (this.looksLikeChart(el)) {
        chartElements.add(el);
      }
    });

    // 4. 직접 자식 중에서 큰 요소들 확인
    Array.from(container.children).forEach(child => {
      if (child.clientWidth > 200 && child.clientHeight > 100) {
        const hasChartContent = child.querySelector('svg') || 
                              child.querySelector('canvas') || 
                              child.innerHTML.includes('chart') ||
                              child.innerHTML.includes('graph');
        if (hasChartContent) {
          chartElements.add(child);
        }
      }
    });

    const result = Array.from(chartElements);
    console.log('차트 요소 검색 결과:', result.map(el => ({
      tagName: el.tagName,
      className: el.className,
      id: el.id,
      width: el.clientWidth,
      height: el.clientHeight
    })));

    return result;
  },

  // 유효한 차트 요소인지 확인
  isValidChartElement(element) {
    // 기본 크기 체크
    if (element.clientWidth < 50 || element.clientHeight < 50) {
      return false;
    }

    // 숨겨진 요소 체크
    const style = window.getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return false;
    }

    return true;
  },

  // 차트처럼 보이는 요소인지 확인
  looksLikeChart(element) {

    const rawClass = element.className;
    const className = typeof rawClass === 'string' ? rawClass : (element.getAttribute('class') || '');
    const id = element.id || '';
    const tagName = element.tagName.toLowerCase();
    
    // 크기 체크
    if (element.clientWidth < 200 || element.clientHeight < 100) {
      return false;
    }

    // 차트 관련 키워드 체크
    const chartKeywords = ['chart', 'graph', 'plot', 'visual', 'diagram'];
    const hasChartKeyword = chartKeywords.some(keyword => 
      className.toLowerCase().includes(keyword) || 
      id.toLowerCase().includes(keyword)
    );

    // SVG나 Canvas 포함 여부
    const hasGraphicContent = element.querySelector('svg') || element.querySelector('canvas');

    // 특정 태그이면서 적절한 크기
    const isGraphicTag = ['svg', 'canvas'].includes(tagName);

    return hasChartKeyword || hasGraphicContent || isGraphicTag;
  },

  // 차트들이 준비될 때까지 대기
  async waitForChartsToBeReady(chartElements, maxWait = 8000) {
    console.log(`${chartElements.length}개 차트의 준비 상태 확인 중...`);
    
    const startTime = Date.now();
    let allReady = false;

    while (!allReady && (Date.now() - startTime) < maxWait) {
      allReady = true;
      
      for (const element of chartElements) {
        if (!this.isChartReady(element)) {
          allReady = false;
          break;
        }
      }

      if (!allReady) {
        await new Promise(resolve => setTimeout(resolve, 300));
      }
    }

    const waitTime = Date.now() - startTime;
    console.log(`차트 준비 완료 (대기 시간: ${waitTime}ms, 모두 준비됨: ${allReady})`);
  },

  // 개별 차트가 준비되었는지 확인
  isChartReady(element) {
    const tagName = element.tagName.toLowerCase();
    
    if (tagName === 'svg') {
      // SVG 차트 확인
      const hasContent = element.children.length > 0;
      const hasGraphicElements = element.querySelector('path, rect, circle, line, g');
      return hasContent && hasGraphicElements;
    } else if (tagName === 'canvas') {
      // Canvas 차트 확인
      const ctx = element.getContext('2d');
      return ctx && element.width > 0 && element.height > 0;
    } else {
      // 기타 컨테이너 확인
      const hasChildren = element.children.length > 0;
      const hasSvg = element.querySelector('svg');
      const hasCanvas = element.querySelector('canvas');
      return hasChildren && (hasSvg || hasCanvas);
    }
  },

  // 개별 차트 캡처
  async captureIndividualChart(sections, chartElement, contentWidth, chartIndex) {
    try {
      console.log(`차트 ${chartIndex} 캡처 시작:`, {
        tagName: chartElement.tagName,
        className: chartElement.className,
        size: `${chartElement.clientWidth}x${chartElement.clientHeight}`
      });

      // 차트를 감싸는 섹션 생성
      const chartSection = document.createElement('div');
      chartSection.style.width = `${contentWidth * 3.78}px`;
      chartSection.style.backgroundColor = 'white';
      chartSection.style.padding = '20px';
      chartSection.style.fontFamily = 'Arial, sans-serif';
      
      // 차트 제목 추가
      const titleHtml = chartIndex === 1 ? 
        '<h2 style="font-size: 18px; margin: 20px 0; color: #333;">3. 분석 차트</h2>' : 
        `<h3 style="font-size: 16px; margin: 15px 0; color: #555;">차트 ${chartIndex}</h3>`;
      
      chartSection.innerHTML = titleHtml;

      // 차트 요소 복제 및 스타일 조정
      const clonedChart = chartElement.cloneNode(true);
      this.adjustChartStyles(clonedChart, contentWidth);
      
      chartSection.appendChild(clonedChart);
      document.body.appendChild(chartSection);

      // 잠시 대기 (렌더링 완료를 위해)
      await new Promise(resolve => setTimeout(resolve, 200));

      // 캔버스로 변환
      const chartCanvas = await html2canvas(chartSection, {
        backgroundColor: 'white',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        foreignObjectRendering: true,
        logging: false,
        ignoreElements: (element) => {
          // 문제가 될 수 있는 요소들 무시
          return element.tagName === 'SCRIPT' || 
                 element.tagName === 'STYLE' || 
                 element.classList?.contains('tooltip');
        }
      });

      document.body.removeChild(chartSection);

      if (chartCanvas.width > 0 && chartCanvas.height > 0) {
        sections.push(chartCanvas);
        console.log(`차트 ${chartIndex} 캡처 성공`);
        return true;
      } else {
        console.warn(`차트 ${chartIndex} 캡처 실패: 빈 캔버스`);
        return false;
      }

    } catch (error) {
      console.error(`차트 ${chartIndex} 캡처 중 오류:`, error);
      return false;
    }
  },

  // 차트 스타일 조정
  adjustChartStyles(chartElement, contentWidth) {
    // 기본 스타일 설정
    chartElement.style.maxWidth = '100%';
    chartElement.style.height = 'auto';
    chartElement.style.display = 'block';
    chartElement.style.margin = '0 auto';
    
    // SVG 특별 처리
    if (chartElement.tagName.toLowerCase() === 'svg') {
      chartElement.style.width = '100%';
      chartElement.style.maxHeight = '400px';
      // viewBox 속성이 없으면 추가
      if (!chartElement.getAttribute('viewBox') && chartElement.clientWidth && chartElement.clientHeight) {
        chartElement.setAttribute('viewBox', `0 0 ${chartElement.clientWidth} ${chartElement.clientHeight}`);
      }
    }
    
    // Canvas 특별 처리
    if (chartElement.tagName.toLowerCase() === 'canvas') {
      const maxWidth = contentWidth * 3.78 - 40; // 패딩 고려
      if (chartElement.width > maxWidth) {
        const ratio = maxWidth / chartElement.width;
        chartElement.style.width = `${maxWidth}px`;
        chartElement.style.height = `${chartElement.height * ratio}px`;
      }
    }
  },

  // 전체 컨테이너 캡처 (대체 방법)
  async captureFullContainerFallback(sections, container, contentWidth) {
    try {
      console.log('전체 컨테이너 대체 캡처 시도...');
      
      // 컨테이너를 스크롤 최상단으로 이동
      container.scrollTop = 0;
      container.scrollLeft = 0;
      
      // 부모 요소들도 확인
      let parent = container.parentElement;
      while (parent) {
        parent.scrollTop = 0;
        parent.scrollLeft = 0;
        parent = parent.parentElement;
      }

      // 약간의 대기 시간
      await new Promise(resolve => setTimeout(resolve, 500));

      const options = {
        backgroundColor: 'white',
        scale: 1.5,
        useCORS: true,
        allowTaint: true,
        foreignObjectRendering: true,
        logging: true,
        scrollX: 0,
        scrollY: 0,
        width: container.scrollWidth || container.clientWidth,
        height: container.scrollHeight || container.clientHeight,
        ignoreElements: (element) => {
          return element.tagName === 'SCRIPT' || element.tagName === 'STYLE';
        }
      };

      console.log('캡처 옵션:', options);
      
      const chartCanvas = await html2canvas(container, options);
      
      if (chartCanvas.width > 0 && chartCanvas.height > 0) {
        // 차트 섹션 헤더 추가
        const headerSection = document.createElement('div');
        headerSection.style.width = `${contentWidth * 3.78}px`;
        headerSection.style.backgroundColor = 'white';
        headerSection.style.padding = '20px';
        headerSection.style.fontFamily = 'Arial, sans-serif';
        headerSection.innerHTML = '<h2 style="font-size: 18px; margin: 20px 0; color: #333;">3. 분석 차트</h2>';
        
        document.body.appendChild(headerSection);
        const headerCanvas = await html2canvas(headerSection, {
          backgroundColor: 'white',
          scale: 2,
          useCORS: true,
          logging: false
        });
        sections.push(headerCanvas);
        document.body.removeChild(headerSection);
        
        // 실제 차트 추가
        sections.push(chartCanvas);
        console.log('전체 컨테이너 캡처 성공');
      } else {
        console.warn('전체 컨테이너 캡처 실패 - 빈 캔버스');
        await this.addNoChartSection(sections, contentWidth);
      }
      
    } catch (error) {
      console.error('전체 컨테이너 캡처 실패:', error);
      await this.addNoChartSection(sections, contentWidth);
    }
  },

  // 차트 없음 섹션 추가
  async addNoChartSection(sections, contentWidth) {
    const noChartSection = document.createElement('div');
    noChartSection.style.width = `${contentWidth * 3.78}px`;
    noChartSection.style.backgroundColor = 'white';
    noChartSection.style.padding = '20px';
    noChartSection.style.fontFamily = 'Arial, sans-serif';
    noChartSection.innerHTML = `
      <h2 style="font-size: 18px; margin: 20px 0; color: #333;">3. 분석 차트</h2>
      <div style="border: 2px dashed #dee2e6; padding: 40px; text-align: center; color: #6c757d; border-radius: 8px;">
        <p style="font-size: 16px; margin-bottom: 10px;">📊 차트 데이터를 찾을 수 없습니다</p>
        <p style="font-size: 14px;">차트가 아직 생성되지 않았거나 화면에 표시되지 않습니다.</p>
        <p style="font-size: 12px; color: #999; margin-top: 10px;">분석을 완료한 후 PDF를 다시 생성해주세요.</p>
      </div>
    `;
    document.body.appendChild(noChartSection);
    const noChartCanvas = await html2canvas(noChartSection, {
      backgroundColor: 'white',
      scale: 2,
      useCORS: true,
      logging: false
    });
    sections.push(noChartCanvas);
    document.body.removeChild(noChartSection);
  },

  // 에러 섹션 추가
  async addErrorSection(sections, contentWidth, errorMessage) {
    const errorSection = document.createElement('div');
    errorSection.style.width = `${contentWidth * 3.78}px`;
    errorSection.style.backgroundColor = 'white';
    errorSection.style.padding = '20px';
    errorSection.style.fontFamily = 'Arial, sans-serif';
    errorSection.innerHTML = `
      <h2 style="font-size: 18px; margin: 20px 0; color: #333;">3. 분석 차트</h2>
      <div style="border: 2px solid #dc3545; padding: 40px; text-align: center; color: #dc3545; border-radius: 8px; background-color: #f8d7da;">
        <p style="font-size: 16px; margin-bottom: 10px;">⚠️ 차트 캡처 중 오류 발생</p>
        <p style="font-size: 14px;">차트가 완전히 로드된 후 다시 시도해주세요.</p>
        <p style="font-size: 12px; color: #721c24; margin-top: 10px;">오류: ${errorMessage}</p>
      </div>
    `;
    document.body.appendChild(errorSection);
    const errorCanvas = await html2canvas(errorSection, {
      backgroundColor: 'white',
      scale: 2,
      useCORS: true,
      logging: false
    });
    sections.push(errorCanvas);
    document.body.removeChild(errorSection);
  },

  // PDF에 섹션들 추가
  async addSectionsToPDF(pdf, sections, pageWidth, pageHeight, margin, contentWidth) {
    let yOffset = margin;
    const availableHeight = pageHeight - (margin * 2);
    const sectionSpacing = 5; // 섹션 간 간격 (mm)

    const sectionHeights = sections.map(canvas => (canvas.height * contentWidth) / canvas.width);
    const totalContentHeight = sectionHeights.reduce((sum, height) => sum + height, 0);
    const totalSpacing = (sections.length - 1) * sectionSpacing;
    const totalHeight = totalContentHeight + totalSpacing;

    const scale = totalHeight > availableHeight ? availableHeight / totalHeight : 1;



    for (let i = 0; i < sections.length; i++) {
      const canvas = sections[i];
      const imgHeight = sectionHeights[i] * scale;



      pdf.addImage(
        canvas.toDataURL('image/png'),
        'PNG',
        margin,
        yOffset,
        contentWidth,
        imgHeight
      );

      yOffset += imgHeight + (sectionSpacing * scale);
    }
  },

  // 디버깅용 헬퍼 함수 - 차트 컨테이너 정보 출력
  debugChartContainer(container) {
    console.log('=== 차트 컨테이너 디버그 정보 ===');
    console.log('컨테이너:', container);
    console.log('크기:', {
      clientWidth: container.clientWidth,
      clientHeight: container.clientHeight,
      scrollWidth: container.scrollWidth,
      scrollHeight: container.scrollHeight,
      offsetWidth: container.offsetWidth,
      offsetHeight: container.offsetHeight
    });
    console.log('스타일:', {
      display: window.getComputedStyle(container).display,
      visibility: window.getComputedStyle(container).visibility,
      opacity: window.getComputedStyle(container).opacity,
      position: window.getComputedStyle(container).position
    });
    console.log('자식 요소 수:', container.children.length);
    console.log('HTML 길이:', container.innerHTML.length);
    
    // 자식 요소들 정보
    Array.from(container.children).forEach((child, index) => {
      console.log(`자식 ${index + 1}:`, {
        tagName: child.tagName,
        className: child.className,
        id: child.id,
        clientWidth: child.clientWidth,
        clientHeight: child.clientHeight
      });
    });

    // SVG 요소들 정보
    const svgs = container.querySelectorAll('svg');
    console.log(`SVG 요소 수: ${svgs.length}`);
    svgs.forEach((svg, index) => {
      console.log(`SVG ${index + 1}:`, {
        clientWidth: svg.clientWidth,
        clientHeight: svg.clientHeight,
        children: svg.children.length,
        viewBox: svg.getAttribute('viewBox')
      });
    });

    // Canvas 요소들 정보
    const canvases = container.querySelectorAll('canvas');
    console.log(`Canvas 요소 수: ${canvases.length}`);
    canvases.forEach((canvas, index) => {
      console.log(`Canvas ${index + 1}:`, {
        width: canvas.width,
        height: canvas.height,
        clientWidth: canvas.clientWidth,
        clientHeight: canvas.clientHeight
      });
    });
  },

  // 차트 캡처 전 사전 검증
  async validateChartCapture(chartsContainerRef) {
    console.log('=== 차트 캡처 사전 검증 ===');
    
    if (!chartsContainerRef) {
      console.error('chartsContainerRef가 없습니다.');
      return false;
    }

    if (!chartsContainerRef.current) {
      console.error('chartsContainerRef.current가 null입니다.');
      return false;
    }

    const container = chartsContainerRef.current;
    
    // 컨테이너가 DOM에 연결되어 있는지 확인
    if (!document.contains(container)) {
      console.error('차트 컨테이너가 DOM에 연결되어 있지 않습니다.');
      return false;
    }

    // 컨테이너가 보이는지 확인
    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      console.warn('차트 컨테이너의 크기가 0입니다:', rect);
    }

    // 디버그 정보 출력
    this.debugChartContainer(container);

    return true;
  }
};

export default PDFGenerator;