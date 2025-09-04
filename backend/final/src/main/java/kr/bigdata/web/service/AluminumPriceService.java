package kr.bigdata.web.service;

import kr.bigdata.web.entity.AluminumPrice;
import kr.bigdata.web.repository.AluminumPriceRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class AluminumPriceService {
    
    @Autowired
    private AluminumPriceRepository aluminumPriceRepository;
    
    // 최신 가격 조회
    public AluminumPrice getLatestPrice() {
        // 방법 1: 메서드 이름 기반 (가장 간단)
        return aluminumPriceRepository.findFirstByAlPriceIsNotNullOrderByDateDesc();
        
        // 방법 2: Pageable 사용
        // Pageable pageable = PageRequest.of(0, 1);
        // List<AluminumPrice> result = aluminumPriceRepository.findLatestWithPageable(pageable);
        // return result.isEmpty() ? null : result.get(0);
    }
    
    // 최근 30일 데이터 조회
    public List<AluminumPrice> getLast30DaysData() {
        Pageable pageable = PageRequest.of(0, 30);
        return aluminumPriceRepository.findLast30DaysWithPageable(pageable);
    }
    
    // 최근 3개월 데이터 조회
    public List<AluminumPrice> getLast3MonthsData() {
        LocalDate threeMonthsAgo = LocalDate.now().minusMonths(3);
        return aluminumPriceRepository.findByDateAfter(threeMonthsAgo);
    }
    
    // 최근 6개월 데이터 조회
    public List<AluminumPrice> getLast6MonthsData() {
        LocalDate sixMonthsAgo = LocalDate.now().minusMonths(6);
        return aluminumPriceRepository.findLast6Months(sixMonthsAgo);
    }
    
    // 최근 N일 데이터 조회 (유연한 방법)
    public List<AluminumPrice> getLastNDaysData(int days) {
        LocalDate nDaysAgo = LocalDate.now().minusDays(days);
        return aluminumPriceRepository.findByDateAfter(nDaysAgo);
    }
}