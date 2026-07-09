package com.example.weatherstation.Controller;

import com.example.weatherstation.Entity.SensorData;
import com.example.weatherstation.Service.DataService;
import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/data")
public class DataController {
    private final DataService dataService;
    public DataController(DataService dataService) {
        this.dataService = dataService;
    }

    @PostMapping
    public ResponseEntity<?> save(@RequestBody SensorData sensorData){

        return new ResponseEntity<>(dataService.save(sensorData), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<?> getData() {
        return new ResponseEntity<>(dataService.getAllData(), HttpStatus.OK);
    }
}
