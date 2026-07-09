package com.example.weatherstation.Service;

import com.example.weatherstation.Entity.SensorData;
import com.example.weatherstation.Repository.SensorRepository;
import org.apache.logging.log4j.message.SimpleMessage;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DataService {
    private final SensorRepository sensorRepository;
    private final SimpMessagingTemplate messagingTemplate;
    public DataService(SensorRepository sensorRepository, SimpMessagingTemplate messagingTemplate) {
        this.sensorRepository = sensorRepository;
        this.messagingTemplate = messagingTemplate;
    }

    public SensorData save(SensorData sensorData){

        SensorData saved = sensorRepository.save(sensorData);

        // PUSH REALTIME
        messagingTemplate.convertAndSend(
                "/topic/sensor",
                saved
        );

        return saved;
    }

    public List<SensorData> getAllData(){
        return sensorRepository.findAll();
    }
}
