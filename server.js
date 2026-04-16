const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuración de Seguridad
// Helmet añade cabeceras de seguridad para prevenir ataques comunes
app.use(helmet());

// Limitación de Peticiones (Rate Limiting) para evitar abusos
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // Máximo 10 descargas por IP en 15 minutos
  message: 'Demasiadas descargas desde esta IP. Por favor, intente de nuevo en 15 minutos.'
});
app.use(limiter);

// Ruta principal para la descarga automática
app.get('/', (req, res) => {
  const apkPath = path.join(__dirname, 'public', 'app.apk');
  
  // Verificamos si el archivo existe antes de enviarlo
  if (fs.existsSync(apkPath)) {
    // Forzamos la descarga del archivo con las cabeceras correctas
    // Content-Disposition: attachment indica al navegador que debe descargar el archivo
    // Content-Type: aplicación de Android para que el sistema lo reconozca
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.download(apkPath, 'app.apk', (err) => {
      if (err) {
        console.error('Error al descargar el archivo:', err);
        if (!res.headersSent) {
          res.status(500).send('Hubo un error al procesar la descarga.');
        }
      }
    });
  } else {
    res.status(404).send('El archivo APK no se encuentra disponible.');
  }
});

// Arrancar el servidor
app.listen(PORT, () => {
  console.log(`Servidor de descarga directa activo en: http://localhost:${PORT}`);
});
