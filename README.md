# IoT Nexus

IoT Nexus is a complete, end-to-end Internet of Things (IoT) stack designed to capture, store, and visualize real-time sensor data (e.g., temperature and humidity from an ESP32 with a DHT11 sensor). 

The project is structured into three main components: an MQTT broker and database, a Python-based backend API, and a Next.js frontend dashboard.

## 🏗️ Architecture & Components

The repository is divided into the following directories:

### 1. `mqtt-server`
Contains the Docker Compose configuration to spin up the infrastructure services.
- **Mosquitto MQTT Broker**: Handles incoming messages from IoT devices on the `esp32/dht11` topic.
- **PostgreSQL Database**: Persists the sensor data (temperature, humidity, and timestamps).

### 2. `iot-backend`
A RESTful API built with Python and FastAPI.
- **MQTT Subscriber**: Automatically connects to the Mosquitto broker, listens for sensor data, and saves it to PostgreSQL using SQLAlchemy.
- **API Endpoints**: Serves the latest and historical sensor data to the frontend (`/`, `/sensor`, `/sensor/latest`, `/sensor/history`).

### 3. `iot-dashboard`
A modern web dashboard built with Next.js (App Router), React 19, and Tailwind CSS v4.
- **Data Visualization**: Uses `recharts` to display historical trends and real-time updates of the sensor readings.

## 🚀 Getting Started

Follow these steps to get the entire stack running locally:

### Step 1: Start the Infrastructure (MQTT & Database)
Navigate to the `mqtt-server` directory and start the Docker containers:
```bash
cd mqtt-server
docker-compose up -d
```
*Note: This starts Mosquitto on port 1883 and PostgreSQL on port 5432.*

### Step 2: Start the Backend API
Open a new terminal, navigate to the `iot-backend` directory, install dependencies, and run the FastAPI server:
```bash
cd iot-backend
# Recommended: Create a virtual environment first
# pip install -r requirements.txt (make sure fastapi, paho-mqtt, sqlalchemy, psycopg2-binary, uvicorn are installed)
fastapi dev main.py
```
*The backend will automatically connect to the MQTT broker and PostgreSQL DB, and expose the API at `http://localhost:8000`.*

### Step 3: Start the Dashboard
Open a new terminal, navigate to the `iot-dashboard` directory, install Node dependencies, and start the Next.js development server:
```bash
cd iot-dashboard
npm install
npm run dev
```
*Access the dashboard in your browser at `http://localhost:3000`.*

## 📡 Hardware Integration (ESP32)
To send data to this platform, your IoT device (like an ESP32) should publish JSON payloads to the `esp32/dht11` topic on the MQTT broker. 

Expected JSON payload format:
```json
{
  "temperature": 24.5,
  "humidity": 60.2
}
```
