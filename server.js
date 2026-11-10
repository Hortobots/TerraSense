/**
 * TerraSense - Monitoramento e Diagnóstico de Solo
 * Servidor Web Node.js / Express com Healthcheck para Render & UptimeRobot
 * 
 * Equipe: Júlia Sayumi Doi Oyama, Laura Camile Lopes Ferreira, Mariana Martins,
 *         Pedro Gabriel Tomazini Trindade, Sophia Izzi
 * Mentores: Tiago Ferreira Gregório, Nycolas Queiroz Gimenez
 * Técnico: Everaldo de Jesus Leal Filho
 * Projeto: FLL - SESI Under Construction, Hortolândia
 */

const path = require('path');
const PORT = process.env.PORT || 3000;

// Tentativa de usar Express; fallback gracioso para HTTP nativo caso express não esteja instalado
let express;
try {
  express = require('express');
} catch (e) {
  express = null;
}

if (express) {
  const app = express();
  const publicDir = path.join(__dirname, 'public');

  // Middleware de segurança básica e compressão amigável
  app.use((req, res, next) => {
    res.setHeader('X-Powered-By', 'TerraSense-FLL');
    next();
  });

  // Endpoints de Healthcheck para UptimeRobot / Cron-Job (Evita Sleep no Render)
  const healthCheckHandler = (req, res) => {
    res.status(200).json({
      status: 'online',
      service: 'TerraSense - Monitoramento e Diagnóstico de Solo',
      team: 'SESI Under Construction - Hortolândia',
      uptime_seconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      web_bluetooth_ready: true,
      endpoints: {
        healthz: '/healthz',
        ping: '/ping',
        info: '/api/info'
      }
    });
  };

  app.get('/healthz', healthCheckHandler);
  app.get('/ping', healthCheckHandler);

  // Endpoint informativo da API
  app.get('/api/info', (req, res) => {
    res.json({
      project: 'TerraSense',
      subproject: 'Diagnóstico Acessível de Solo e Economia Circular',
      team_members: [
        'Júlia Sayumi Doi Oyama',
        'Laura Camile Lopes Ferreira',
        'Mariana Martins',
        'Pedro Gabriel Tomazini Trindade',
        'Sophia Izzi'
      ],
      mentors: ['Tiago Ferreira Gregório', 'Nycolas Queiroz Gimenez'],
      technician: 'Everaldo de Jesus Leal Filho',
      institution: 'FLL - SESI Under Construction, Hortolândia',
      sensors: ['Umidade Capacitiva v1.2', 'Temperatura DS18B20', 'pH Analógico / Colorimétrico'],
      cost_range: 'R$ 95,00 a R$ 140,00'
    });
  });

  // Servir arquivos estáticos do frontend
  app.use(express.static(publicDir));

  // Fallback para SPA (qualquer rota não encontrada devolve index.html)
  app.get('*', (req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(` 🌱 TerraSense Web App rodando na porta ${PORT}`);
    console.log(` 🚀 URL Local: http://localhost:${PORT}`);
    console.log(` 🩺 Healthcheck (UptimeRobot): http://localhost:${PORT}/healthz`);
    console.log(` 🌿 SESI Under Construction - Hortolândia (FLL)`);
    console.log(`=======================================================`);
  });
} else {
  // Servidor nativo HTTP Node.js sem dependências externas
  const http = require('http');
  const fs = require('fs');

  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
  };

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    
    // Healthcheck
    if (url.pathname === '/healthz' || url.pathname === '/ping') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify({
        status: 'online',
        service: 'TerraSense - Monitoramento e Diagnóstico de Solo',
        team: 'SESI Under Construction - Hortolândia',
        uptime_seconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString()
      }));
    }

    // Servir arquivos estáticos
    let filePath = path.join(__dirname, 'public', url.pathname === '/' ? 'index.html' : url.pathname);
    
    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        filePath = path.join(__dirname, 'public', 'index.html');
      }

      const ext = path.extname(filePath);
      const contentType = mimeTypes[ext] || 'application/octet-stream';

      fs.readFile(filePath, (readErr, content) => {
        if (readErr) {
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          return res.end('Erro interno ao ler arquivo.');
        }
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
      });
    });
  });

  server.listen(PORT, () => {
    console.log(`[Native HTTP] TerraSense rodando em http://localhost:${PORT}`);
    console.log(`Healthcheck: http://localhost:${PORT}/healthz`);
  });
}

