package kr.bigdata.web.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "tb_alloy_price")
public class AluminumPrice {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "price_idx")
    private Integer priceIdx;
    
    @Column(name = "al_price", precision = 12, scale = 1)
    private BigDecimal alPrice;
    
    @Column(name = "date")
    private LocalDate date;
    
    // 기본 생성자
    public AluminumPrice() {}
    
    // 생성자
    public AluminumPrice(BigDecimal alPrice, LocalDate date) {
        this.alPrice = alPrice;
        this.date = date;
    }
    
    // Getter/Setter
    public Integer getPriceIdx() { return priceIdx; }
    public void setPriceIdx(Integer priceIdx) { this.priceIdx = priceIdx; }
    
    public BigDecimal getAlPrice() { return alPrice; }
    public void setAlPrice(BigDecimal alPrice) { this.alPrice = alPrice; }
    
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
}

