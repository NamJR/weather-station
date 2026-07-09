package com.example.weatherstation.Service;

import com.example.weatherstation.Dto.SensorDto;
import com.example.weatherstation.Entity.SensorData;
import com.example.weatherstation.Repository.SensorRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.integration.annotation.ServiceActivator;
import org.springframework.messaging.Message;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class MqttListener {
    @Autowired
    private SensorRepository sensorRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    private ObjectMapper mapper = new ObjectMapper();

    @ServiceActivator(inputChannel = "mqttInputChannel")
    public void handleMessage(Message<?> message) {

        try {

            String payload = message.getPayload().toString();

            String topic = message.getHeaders()
                    .get("mqtt_receivedTopic")
                    .toString();

            String deviceId = topic.split("/")[1];

            SensorDto dto = mapper.readValue(
                    payload,
                    SensorDto.class
            );

            SensorData data = new SensorData();

            data.setDeviceId(deviceId);
            data.setTemperature(dto.getTemperature());
            data.setHumidity(dto.getHumidity());
            data.setCreatedAt(LocalDateTime.now());

            SensorData saved = sensorRepository.save(data);

            // PUSH REALTIME
            messagingTemplate.convertAndSend(
                    "/topic/sensor",
                    saved
            );

            System.out.println("Saved: " + payload);

        } catch (Exception e) {

            e.printStackTrace();
        }
    }
}
