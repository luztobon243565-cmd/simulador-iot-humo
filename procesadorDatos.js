const mqtt = require("mqtt");
const axios = require("axios");

const enviarCorreo = require("./notificador"); 

const MQTT_BROKER = "mqtt://localhost";
const MQTT_TOPIC = "sensores/humo";
const API_URL = "https://poor-peaches-roll.loca.lt/lecturas"; 

const client = mqtt.connect(MQTT_BROKER);


client.on("connect", () => {
    console.log(" Procesador: Conectado al Broker MQTT.");
    client.subscribe(MQTT_TOPIC, (err) => {
        if (!err) {
            console.log(`📡 Procesador: Suscrito al tema: ${MQTT_TOPIC}`);
        }
    });
});

client.on("error", (err) => {
    console.error(" Error de conexión MQTT:", err.message);
});

client.on("message", (topic, message) => {
    console.log("\n--- DATO RECIBIDO ---");
    console.log(`Tema: ${topic}`);
    
    const lecturaProcesada = asegurarCalidad(message.toString());
    
    if (lecturaProcesada) {
        procesarLectura(lecturaProcesada);
    } else {
        console.warn(" QC FALLIDO: Dato descartado por calidad.");
    }
});



function asegurarCalidad(payload) {
    let lectura;
    try {
        lectura = JSON.parse(payload);
        
        if (typeof lectura.valor !== 'number' || lectura.valor < 0 || lectura.valor >= 1000) {
            console.error(` QC Fallido: Valor (${lectura.valor}) fuera del rango físico (0-999).`);
            return null;
        }

        if (!lectura.sensorId || !lectura.timestamp) {
            console.error(" QC Fallido: Faltan campos esenciales (sensorId/timestamp).");
            return null;
        }

        lectura.processedAt = new Date().toISOString();
        return lectura;

    } catch (e) {
        console.error(" QC Fallido: Payload no es un JSON válido.");
        return null;
    }
}


/**
 * @param {Object} lectura 
 */
async function procesarLectura(lectura) {
    const { valor, sensorId } = lectura;

    if (valor >= 700) {
        console.log(` Alerta detectada! Valor: ${valor}. Disparando notificación...`);
        enviarCorreo(
            " ALERTA CRÍTICA (Procesador)",
            `El sensor ${sensorId} reportó un nivel de ${valor} después del QC. Reacción inmediata del sistema.`
        );
    }

    try {
        console.log(" Enviando datos a la API para almacenamiento...");
        const respuesta = await axios.post(API_URL, lectura);
        console.log(" Almacenamiento: Lectura enviada a la API. Estado:", respuesta.status);
    } catch (error) {
        console.error(" Almacenamiento Fallido: Error al enviar a la API:", error.message);
    }
}

console.log("Iniciando Procesador/Consumidor de Datos MQTT...");