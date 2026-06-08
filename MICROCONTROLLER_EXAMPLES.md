# Contoh Implementasi Mikrokontroler

Panduan implementasi IoT Data Logger dengan berbagai platform mikrokontroler.

---

## 🔧 ESP32 dengan Arduino IDE

### Library yang Dibutuhkan

Di Arduino IDE, install library berikut:
1. `WiFi` (built-in)
2. `HTTPClient` (built-in)
3. `ArduinoJson` (optional, untuk parsing JSON)

### Kode Contoh - ESP32

```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// ===== CONFIGURATION =====
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* serverUrl = "http://your-domain.com/api/sensor"; // Ganti dengan domain/IP Anda
const int sensorPin = 34; // GPIO34 untuk ADC (sensor analog)
const unsigned long sendInterval = 5000; // Kirim setiap 5 detik (dalam ms)

// ===== GLOBAL VARIABLES =====
unsigned long lastSendTime = 0;
WiFiClient client;

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n\nStarting IoT Data Logger...");
  
  // Connect to WiFi
  connectToWiFi();
  
  Serial.println("Setup complete!");
}

void loop() {
  // Check WiFi connection
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected, reconnecting...");
    connectToWiFi();
  }
  
  // Send sensor data at intervals
  if (millis() - lastSendTime >= sendInterval) {
    lastSendTime = millis();
    
    // Baca nilai sensor
    float sensorValue = readSensor();
    
    Serial.print("Sensor Value: ");
    Serial.println(sensorValue);
    
    // Kirim ke server
    sendSensorData(sensorValue);
  }
  
  delay(100);
}

void connectToWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(ssid);
  
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected!");
    Serial.print("IP address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\nFailed to connect to WiFi");
  }
}

float readSensor() {
  // Baca ADC value dan konversi ke voltage
  // ADC range: 0-4095, mapping ke 0-3.3V
  int rawValue = analogRead(sensorPin);
  float voltage = (rawValue / 4095.0) * 3.3;
  
  // Konversi ke temperature (contoh: NTC thermistor, perlu calibration)
  // Untuk simplicity, kita langsung gunakan raw value
  float sensorValue = (rawValue / 4095.0) * 100; // 0-100
  
  return sensorValue;
}

void sendSensorData(float sensorValue) {
  if (!client.connect(parseHost(serverUrl), getPort(serverUrl))) {
    Serial.println("Connection failed");
    return;
  }
  
  // Create JSON payload
  StaticJsonDocument<256> doc;
  doc["sensor_value"] = sensorValue;
  
  String jsonString;
  serializeJson(doc, jsonString);
  
  Serial.print("Sending JSON: ");
  Serial.println(jsonString);
  
  // Create HTTP POST request
  HTTPClient http;
  http.begin(client, serverUrl);
  http.addHeader("Content-Type", "application/json");
  
  int httpResponseCode = http.POST(jsonString);
  
  // Handle response
  if (httpResponseCode > 0) {
    Serial.print("HTTP Response code: ");
    Serial.println(httpResponseCode);
    
    String response = http.getString();
    Serial.println("Response: " + response);
  } else {
    Serial.print("Error code: ");
    Serial.println(httpResponseCode);
  }
  
  http.end();
}

const char* parseHost(const char* url) {
  // Simplified: assumes format "http://host/path"
  static char host[100];
  int start = 7; // Skip "http://"
  int end = 0;
  while (url[start + end] != '/' && url[start + end] != ':' && url[start + end] != '\0') {
    end++;
  }
  strncpy(host, url + start, end);
  host[end] = '\0';
  return host;
}

int getPort(const char* url) {
  // Check if port specified in URL
  const char* portStart = strchr(url, ':');
  if (portStart && portStart[1] >= '0' && portStart[1] <= '9') {
    return atoi(portStart + 1);
  }
  return 80; // Default HTTP port
}
```

### Catatan Penting

1. **WiFi Configuration**: Ganti `YOUR_WIFI_SSID` dan `YOUR_WIFI_PASSWORD`
2. **Server URL**: Ubah `serverUrl` sesuai domain/IP Anda
3. **Sensor Pin**: Sesuaikan dengan pin yang Anda gunakan (GPIO34 untuk ESP32 ADC)
4. **Send Interval**: Ubah `sendInterval` untuk frekuensi pengiriman

---

## 🔌 Arduino UNO dengan Ethernet Shield

```cpp
#include <Ethernet.h>
#include <SPI.h>

// MAC address for Ethernet shield
byte mac[] = {0xDE, 0xAD, 0xBE, 0xEF, 0xFE, 0xED};

// Static IP (ubah sesuai network Anda)
IPAddress ip(192, 168, 1, 100);

// Server address
const char serverAddress[] = "your-domain.com"; // atau IP: "192.168.1.50"
const int serverPort = 80;

EthernetClient client;

void setup() {
  Serial.begin(9600);
  delay(1000);
  
  // Initialize Ethernet
  if (Ethernet.begin(mac)) {
    Serial.println("Ethernet initialized");
    Serial.print("IP: ");
    Serial.println(Ethernet.localIP());
  } else {
    Serial.println("Failed to configure Ethernet using DHCP");
    Ethernet.begin(mac, ip);
  }
  
  delay(1000);
}

void loop() {
  // Read sensor
  int sensorValue = analogRead(A0);
  float voltage = (sensorValue / 1023.0) * 5.0;
  
  Serial.print("Sensor: ");
  Serial.println(voltage);
  
  // Send data every 5 seconds
  sendData(voltage);
  
  delay(5000);
}

void sendData(float sensorValue) {
  // Connect to server
  if (client.connect(serverAddress, serverPort)) {
    Serial.println("Connected to server");
    
    // Prepare JSON payload
    String json = "{\"sensor_value\": " + String(sensorValue, 2) + "}";
    
    // Send HTTP POST request
    client.println("POST /api/sensor HTTP/1.1");
    client.print("Host: ");
    client.println(serverAddress);
    client.println("Content-Type: application/json");
    client.print("Content-Length: ");
    client.println(json.length());
    client.println("Connection: close");
    client.println();
    client.println(json);
    
    // Read response
    while (client.connected()) {
      if (client.available()) {
        char c = client.read();
        Serial.write(c);
      }
    }
    
    client.stop();
    Serial.println("\nDisconnected");
  } else {
    Serial.println("Connection failed");
  }
}
```

---

## 🐍 Python untuk Raspberry Pi

```python
import requests
import json
import time
import board
import adafruit_ads1x15.ads1115 as ADS
from adafruit_ads1x15.analog_in import AnalogIn
import busio

# ===== CONFIGURATION =====
SERVER_URL = "http://your-domain.com/api/sensor"
SEND_INTERVAL = 5  # seconds

# Initialize I2C and ADC
i2c = busio.I2C(board.SCL, board.SDA)
ads = ADS.ADS1115(i2c)
channel = AnalogIn(ads, ADS.P0)  # Channel 0

def read_sensor():
    """Read sensor value from ADC"""
    voltage = channel.voltage
    # Convert voltage to sensor value (0-100)
    sensor_value = (voltage / 3.3) * 100
    return sensor_value

def send_data(sensor_value):
    """Send sensor data to server"""
    try:
        payload = {"sensor_value": round(sensor_value, 2)}
        headers = {"Content-Type": "application/json"}
        
        response = requests.post(
            SERVER_URL,
            json=payload,
            headers=headers,
            timeout=5
        )
        
        if response.status_code == 201:
            print(f"✓ Data sent successfully: {payload}")
            print(f"  Response: {response.json()}")
        else:
            print(f"✗ Error: {response.status_code} - {response.text}")
    
    except requests.exceptions.RequestException as e:
        print(f"✗ Connection error: {e}")

def main():
    """Main loop"""
    print("Starting IoT Data Logger (Python/Raspberry Pi)")
    print(f"Server: {SERVER_URL}")
    print(f"Send interval: {SEND_INTERVAL}s\n")
    
    try:
        while True:
            # Read sensor
            sensor_value = read_sensor()
            print(f"Sensor value: {sensor_value:.2f}")
            
            # Send data
            send_data(sensor_value)
            
            # Wait
            time.sleep(SEND_INTERVAL)
    
    except KeyboardInterrupt:
        print("\n\nShutdown requested")

if __name__ == "__main__":
    main()
```

### Install Dependencies untuk Raspberry Pi:

```bash
# Update system
sudo apt-get update
sudo apt-get upgrade

# Install Python libraries
pip install requests adafruit-circuitpython-ads1x15

# Run script
python3 sensor_logger.py
```

---

## 🧪 Testing di Local Machine

### Dengan cURL

```bash
# Single data point
curl -X POST http://localhost:3000/api/sensor \
  -H "Content-Type: application/json" \
  -d '{"sensor_value": 42.5}'

# Multiple data points (loop)
for i in {1..10}; do
  value=$((RANDOM % 100))
  curl -X POST http://localhost:3000/api/sensor \
    -H "Content-Type: application/json" \
    -d "{\"sensor_value\": $value}"
  sleep 1
done
```

### Dengan Python

```python
import requests
import time
import random

url = "http://localhost:3000/api/sensor"

for i in range(10):
    value = random.uniform(20, 40)  # Random temp 20-40°C
    response = requests.post(url, json={"sensor_value": value})
    print(f"{i+1}. Sent: {value:.2f} - Response: {response.status_code}")
    time.sleep(1)
```

### Dengan Postman

1. Method: `POST`
2. URL: `http://localhost:3000/api/sensor`
3. Headers:
   - `Content-Type: application/json`
4. Body (raw JSON):
   ```json
   {
     "sensor_value": 35.5
   }
   ```
5. Klik "Send"

---

## 🚀 Deployment Tips

### Untuk ESP32 di Production

```cpp
// Gunakan HTTPS (selalu di production)
const char* serverUrl = "https://your-domain.com/api/sensor";

// Include CA certificate
const char* ca_cert = R"EOF(
-----BEGIN CERTIFICATE-----
... (certificate content)
-----END CERTIFICATE-----
)EOF";

// Use WiFiClientSecure
WiFiClientSecure client;
client.setCACert(ca_cert);
http.begin(client, serverUrl);
```

### Environment Variables untuk URL

Simpan server URL di EEPROM atau SPIFFS (flash storage):

```cpp
#include <SPIFFS.h>

void readConfig() {
  if(!SPIFFS.begin(true)) {
    Serial.println("SPIFFS Mount Failed");
    return;
  }
  
  File file = SPIFFS.open("/config.txt", "r");
  if (!file) {
    Serial.println("Config file not found");
    return;
  }
  
  String serverUrl = file.readStringUntil('\n');
  file.close();
}
```

---

## 📊 Troubleshooting

| Problem | Solution |
|---------|----------|
| WiFi tidak connect | Check SSID/password, verify signal strength |
| Endpoint tidak ditemukan (404) | Pastikan URL benar (http/https, port, path) |
| Data tidak tersimpan | Check Supabase connection, RLS policies |
| Timeout | Increase timeout value, check network latency |
| Memory error | Reduce JSON size, use static allocation |

---

**Happy coding! 🚀**
