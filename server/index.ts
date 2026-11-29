import { createApp } from './app.js';
import { config } from './config/index.js';

const app = createApp();

const server = app.listen(config.port, '0.0.0.0', () => {
  console.log(`[AeroMitra] Server running on http://0.0.0.0:${config.port} (${config.nodeEnv})`);
  console.log(`[AeroMitra] Gemini API key configured: ${Boolean(config.geminiApiKey)}`);
});

// Graceful shutdown handling for cloud container hosting (Render)
function shutdown(signal: string) {
  console.log(`[AeroMitra] Received ${signal}. Gracefully closing HTTP server...`);
  server.close(() => {
    console.log('[AeroMitra] HTTP server closed. Process exiting safely.');
    process.exit(0);
  });

  // Force exit if hanging
  setTimeout(() => {
    console.error('[AeroMitra] Forced exit after timeout.');
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
