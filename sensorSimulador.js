const mqtt = require("mqtt");
const axios = require("axios");
const enviarCorreo = require("./notificador"); 

const INTERVALO_MS = 5000;
const API_URL = "https://poor-peaches-roll.loca.lt/lecturas"; 
const MQTT_BROKER = "mqtt://localhost"; 

const client = mqtt.connect(MQTT_BROKER);

client.on("connect", () => {
  console.log(" Conectado a Mosquitto MQTT");
});

client.on("error", (err) => {
  console.error(" Error de conexión MQTT:", err.message);
});

function generarValor() {
  return Math.floor(Math.random() * 1000);
}


function generarLectura(sensorId) {
  const valor = generarValor();
  const esAlerta = valor >= 400;

  let mensajeAlerta = "";
  
  if (valor >= 700) {
    mensajeAlerta = " NIVEL CRITICO DE HUMO DETECTADO ";
    enviarCorreo(
      " Alerta crítica de humo",
      `El sensor ${sensorId} detectó un nivel de humo de ${valor}. ¡Revisar inmediatamente!`
    );

  } else if (valor >= 400) {
    mensajeAlerta = "Nivel alto de humo detectado";
  } else {
    mensajeAlerta = "Normal";
  }

  return {
    sensorId,
    valor,
    timestamp: new Date().toISOString(),
    esAlerta,
    mensajeAlerta
  };
}

async function simularSensorHumo() {
  const lectura = generarLectura("sensor_humo_01");

  console.clear();
  console.log(" Lectura simulada del sensor de humo:");
  console.table([lectura]);

  const mensaje = JSON.stringify(lectura);
  client.publish("sensores/humo", mensaje);
  console.log(" Lectura publicada en MQTT -> tema: sensores/humo");

  try {
    const respuesta = await axios.post(API_URL, lectura);
    console.log(" Lectura enviada a la API:", respuesta.status);
  } catch (error) {
    console.error(" Error al enviar lectura a la API:", error.message);
  }
}

console.log(" Iniciando simulador de sensor de humo...");
setInterval(simularSensorHumo, INTERVALO_MS);