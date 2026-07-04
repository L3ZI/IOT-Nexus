from fastapi import FastAPI, Depends
import paho.mqtt.client as mqtt
import json
from database import SessionLocal
from models import SensorData, create_tables
from sqlalchemy import desc
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins = [
        "http://localhost:3000"
    ],

    allow_methods =["*"],
    allow_headers=["*"]
)

latest_data = {}

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

#mqtt message received
def on_message(client, userdata, msg):
    global latest_data

    try:
        data = json.loads(msg.payload.decode())
    except json.JSONDecodeError as exc:
        print("Invalid MQTT payload:", exc)
        return

    latest_data = data

    try:
        db = SessionLocal()
        sensor = SensorData(
            temperature=data["temperature"],
            humidity=data["humidity"]
        )
        db.add(sensor)
        db.commit()
    except Exception as exc:
        print("Database save failed:", exc)
    finally:
        if 'db' in locals():
            db.close()

    print("Saved", data)

mqtt_client = mqtt.Client()
mqtt_client.on_message = on_message

@app.on_event("startup")
def startup():
    try:
        create_tables()
    except Exception as exc:
        print("Database not available during startup, continuing without creating tables:", exc)
    
    # Connect to MQTT broker
    try:
        mqtt_client.connect("localhost", 1883)
        mqtt_client.subscribe("esp32/dht11")
        mqtt_client.loop_start()
        print("MQTT broker connected successfully")
    except Exception as exc:
        print("MQTT broker connection failed:", exc)

@app.get('/')
def home():
    return {"message": "Server running"}


@app.get('/sensor')
def sensor():
    return latest_data

@app.get('/sensor/latest')
def latest_sensor(db: Session = Depends(get_db)):
    data = db.query(SensorData).order_by(desc(SensorData.created_at)).first()

    if data:
        return{
            "temperature": data.temperature,
            "humidity": data.humidity,
            "time": data.created_at
        }
    return{
        "message": "no data"
    }


@app.get('/sensor/history')
def sensor_history(db: Session = Depends(get_db)):
    data = db.query(SensorData).order_by(SensorData.created_at).all()

    return [
        {
        "temperature": x.temperature,
        "humidity": x.humidity,
        "time": x.created_at
        }
        for x in data
    ]

