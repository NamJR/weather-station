
#include <WiFi.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <Adafruit_Sensor.h>
#include <DHT.h>
#include <PubSubClient.h>
#include <WiFiClientSecure.h>

// ======================================================
// OLED
// ======================================================

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64

Adafruit_SSD1306 display(
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  &Wire,
  -1
);

// ======================================================
// DHT
// ======================================================

#define DHTPIN 14
#define DHTTYPE DHT22

DHT dht(DHTPIN, DHTTYPE);

// ======================================================
// MQTT
// ======================================================

const char* mqtt_server =
  "6ca54b80f52e440d82f99fa54b5010dd.s1.eu.hivemq.cloud";

const int mqtt_port = 8883;

const char* mqtt_user = "WeatherStation";
const char* mqtt_pass = "NgoHoangNam2004@";

// ======================================================
// MQTT CLIENT
// ======================================================

WiFiClientSecure espClient;
PubSubClient client(espClient);

// ======================================================
// TIMER
// ======================================================

unsigned long lastSend = 0;

// ======================================================
// MQTT RECONNECT
// ======================================================

void reconnectMQTT() {

  static unsigned long lastAttempt = 0;

  // reconnect mỗi 5 giây
  if (millis() - lastAttempt < 5000) {
    return;
  }

  lastAttempt = millis();

  if (client.connected()) {
    return;
  }

  Serial.print("Connecting MQTT...");

  String clientId =
    "ESP32-" + String((uint32_t)ESP.getEfuseMac(), HEX);

  if (
    client.connect(
      clientId.c_str(),
      mqtt_user,
      mqtt_pass
    )
  ) {

    Serial.println("connected");

  } else {

    Serial.print("failed, rc=");
    Serial.println(client.state());
  }
}

// ======================================================
// WIFI SMARTCONFIG
// ======================================================

void connectWiFi() {

  WiFi.mode(WIFI_STA);

  delay(500);

  // ======================================================
  // START SMARTCONFIG
  // ======================================================

  WiFi.beginSmartConfig();

  Serial.println("Waiting SmartConfig...");

  // ======================================================
  // OLED INIT SCREEN
  // ======================================================

  display.clearDisplay();

  display.setTextSize(1);
  display.setTextColor(WHITE);

  display.setCursor(0, 0);
  display.println("Waiting SmartConfig...");
  display.display();

  int dot = 0;

  unsigned long smartStart = millis();

  // ======================================================
  // WAIT SMARTCONFIG
  // ======================================================

  while (!WiFi.smartConfigDone()) {

    delay(500);

    Serial.print(".");

    display.clearDisplay();

    display.setTextSize(1);

    display.setCursor(0, 0);
    display.println("Waiting SmartConfig");

    display.setCursor(0, 20);

    for (int i = 0; i < dot; i++) {
      display.print(".");
    }

    display.display();

    dot++;

    if (dot > 10) {
      dot = 0;
    }

    // ======================================================
    // TIMEOUT
    // ======================================================

    if (millis() - smartStart > 60000) {

      Serial.println("\nSmartConfig timeout");

      ESP.restart();
    }

    yield();
  }

  Serial.println("\nSmartConfig received");

  // ======================================================
  // CONNECT WIFI
  // ======================================================

  display.clearDisplay();

  display.setTextSize(1);

  display.setCursor(0, 0);

  display.println("SmartConfig OK");

  display.println("Connecting WiFi...");

  display.display();

  unsigned long connectStart = millis();

  while (WiFi.status() != WL_CONNECTED) {

    delay(500);

    Serial.print("#");

    display.clearDisplay();

    display.setCursor(0, 0);

    display.println("Connecting WiFi...");

    display.println(WiFi.SSID());

    display.display();

    // ======================================================
    // TIMEOUT
    // ======================================================

    if (millis() - connectStart > 30000) {

      Serial.println("\nWiFi connect fail");

      ESP.restart();
    }

    yield();
  }

  Serial.println("\nWiFi connected");

  Serial.println(WiFi.localIP());

  // ======================================================
  // FINAL SCREEN
  // ======================================================

  display.clearDisplay();

  display.setCursor(0, 0);

  display.println("WiFi Connected!");

  display.setCursor(0, 10);

  display.println(WiFi.localIP());

  display.display();

  delay(1500);
}

// ======================================================
// SETUP
// ======================================================

void setup() {

  Serial.begin(115200);

  // ======================================================
  // IMPORTANT FOR OLED STABILITY
  // ======================================================

  delay(3000);

  // ======================================================
  // I2C
  // ======================================================

  Wire.begin(21, 22);

  Wire.setClock(100000);

  delay(500);

  // ======================================================
  // OLED
  // ======================================================

  if (
    !display.begin(
      SSD1306_SWITCHCAPVCC,
      0x3C
    )
  ) {

    Serial.println("OLED failed");

    while (true);
  }

  display.clearDisplay();

  display.display();

  delay(200);

  display.setTextColor(WHITE);

  // ======================================================
  // BOOT SCREEN
  // ======================================================

  display.setTextSize(1);

  display.setCursor(0, 0);

  display.println("ESP32 Weather");

  display.println("Booting...");

  display.display();

  // ======================================================
  // DHT
  // ======================================================

  dht.begin();

  // ======================================================
  // WIFI
  // ======================================================

  connectWiFi();

  // ======================================================
  // MQTT TLS
  // ======================================================

  espClient.setInsecure();

  client.setServer(
    mqtt_server,
    mqtt_port
  );

  client.setKeepAlive(60);

  // ======================================================
  // READY SCREEN
  // ======================================================

  display.clearDisplay();

  display.setCursor(0, 0);

  display.println("System Ready");

  display.display();

  delay(1000);
}

// ======================================================
// LOOP
// ======================================================

void loop() {

  // ======================================================
  // WIFI RECONNECT
  // ======================================================

  if (WiFi.status() != WL_CONNECTED) {

    Serial.println("WiFi lost");

    WiFi.reconnect();
  }

  // ======================================================
  // MQTT
  // ======================================================

  if (!client.connected()) {
    reconnectMQTT();
  }

  client.loop();

  // ======================================================
  // SEND EVERY 3s
  // ======================================================

  if (millis() - lastSend >= 3000) {

    lastSend = millis();

    float t = dht.readTemperature();

    float h = dht.readHumidity();

    Serial.printf(
      "Temp: %.2f | Humi: %.2f\n",
      t,
      h
    );

    display.clearDisplay();

    // ======================================================
    // VALID DATA
    // ======================================================

    if (!isnan(t) && !isnan(h)) {

      // ======================================================
      // MQTT JSON
      // ======================================================

      char payload[100];

      snprintf(
        payload,
        sizeof(payload),
        "{\"temperature\":%.1f,\"humidity\":%.1f}",
        t,
        h
      );

      bool ok =
        client.publish(
          "iot/device01/data",
          payload
        );

      Serial.println(
        ok
        ? "MQTT Sent OK"
        : "MQTT Send FAIL"
      );

      // ======================================================
      // OLED
      // ======================================================

      display.setTextSize(1);

      display.setCursor(0, 0);
      display.print("Temp:");

      display.setTextSize(2);

      display.setCursor(0, 10);

      display.print(t, 1);

      display.print(" C");

      display.setTextSize(1);

      display.setCursor(0, 35);

      display.print("Humi:");

      display.setTextSize(2);

      display.setCursor(0, 45);

      display.print(h, 1);

      display.print(" %");

    } else {

      // ======================================================
      // DHT ERROR
      // ======================================================

      display.setTextSize(1);

      display.setCursor(0, 0);

      display.println("DHT ERROR");
    }

    display.display();
  }
}

