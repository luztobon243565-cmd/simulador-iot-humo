
async function enviarCorreo(asunto, mensaje) {
  await new Promise((resolve) => setTimeout(resolve, 50));

  console.log("\n=======================================================");
  console.log("📨 SIMULACIÓN DE CORREO DE ALERTA EXITOSA 📬");
  console.log("-------------------------------------------------------");
  console.log(`ASUNTO: ${asunto}`);
  console.log(`MENSAJE: ${mensaje}`);
  console.log("DESTINATARIO: destinatario_simulado@proyecto.com");
  console.log(
    "Resultado:  La función de envío de correo fue llamada correctamente."
  );
  console.log("=======================================================\n");
}

module.exports = enviarCorreo;
