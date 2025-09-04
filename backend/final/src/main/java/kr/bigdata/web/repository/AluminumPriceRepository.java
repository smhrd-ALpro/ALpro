package kr.bigdata.web.repository;

import kr.bigdata.web.entity.AluminumPrice;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AluminumPriceRepository extends JpaRepository<AluminumPrice, Integer> {
    
    // 방법 1: Pageable을 사용한 최신 가격 조회
    @Query("SELECT a FROM AluminumPrice a WHERE a.alPrice IS NOT NULL ORDER BY a.date DESC")
    List<AluminumPrice> findLatestWithPageable(Pageable pageable);
    
    // 방법 2: 메서드 이름 기반 쿼리로 최신 가격 조회
    AluminumPrice findFirstByAlPriceIsNotNullOrderByDateDesc();
    
    // 방법 3: Pageable을 사용한 최근 30일 데이터 조회
    @Query("SELECT a FROM AluminumPrice a WHERE a.alPrice IS NOT NULL ORDER BY a.date DESC")
    List<AluminumPrice> findLast30DaysWithPageable(Pageable pageable);
    
    // 방법 4: 날짜 파라미터를 사용한 최근 6개월 데이터 조회
    @Query("SELECT a FROM AluminumPrice a WHERE a.alPrice IS NOT NULL AND a.date >= :sixMonthsAgo ORDER BY a.date DESC")
    List<AluminumPrice> findLast6Months(@Param("sixMonthsAgo") LocalDate sixMonthsAgo);
    
    // 추가: 특정 날짜 이후 데이터 조회 (더 유연한 방법)
    @Query("SELECT a FROM AluminumPrice a WHERE a.alPrice IS NOT NULL AND a.date >= :fromDate ORDER BY a.date DESC")
    List<AluminumPrice> findByDateAfter(@Param("fromDate") LocalDate fromDate);
}