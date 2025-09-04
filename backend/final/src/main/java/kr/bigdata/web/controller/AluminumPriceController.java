package kr.bigdata.web.controller;

import kr.bigdata.web.entity.AluminumPrice;
import kr.bigdata.web.service.AluminumPriceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000")
public class AluminumPriceController {
    
    @Autowired
    private AluminumPriceService service;
    
    @GetMapping("/aluminum-price/current")
    public ResponseEntity<AluminumPrice> getCurrentPrice() {
        AluminumPrice currentPrice = service.getLatestPrice();
        return ResponseEntity.ok(currentPrice);
    }
    
    @GetMapping("/aluminum-price/30days")
    public ResponseEntity<List<AluminumPrice>> getLast30Days() {
        List<AluminumPrice> prices = service.getLast30DaysData();
        return ResponseEntity.ok(prices);
    }
    
    @GetMapping("/aluminum-price/3months")
    public ResponseEntity<List<AluminumPrice>> getLast3Months() {
        List<AluminumPrice> prices = service.getLast3MonthsData();
        return ResponseEntity.ok(prices);
    }
    
    @GetMapping("/aluminum-price/6months")
    public ResponseEntity<List<AluminumPrice>> getLast6Months() {
        List<AluminumPrice> prices = service.getLast6MonthsData();
        return ResponseEntity.ok(prices);
    }
    
    @GetMapping("/aluminum-price/days/{days}")
    public ResponseEntity<List<AluminumPrice>> getLastNDays(@PathVariable int days) {
        List<AluminumPrice> prices = service.getLastNDaysData(days);
        return ResponseEntity.ok(prices);
    }
}
