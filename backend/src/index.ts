import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app';
import connection from './db';
import { setIO } from './socket';

const PORT = process.env.PORT || 3000;
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:8080';

async function waitForDatabase(maxRetries = 15, delayMs = 2000): Promise<void> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await connection.query('SELECT 1');
      console.log('Adatbazis kapcsolat OK');
      return;
    } catch (error) {
      console.log(`Adatbazis kapcsolodas... (${attempt}/${maxRetries})`);
      if (attempt === maxRetries) {
        throw new Error('Nem sikerult csatlakozni az adatbazishoz');
      }
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }
}

waitForDatabase()
  .then(() => {
    const httpServer = createServer(app);

    const io = new SocketIOServer(httpServer, {
      cors: {
        origin: corsOrigin.split(','),
        credentials: true,
      },
    });

    setIO(io);

    io.on('connection', (socket) => {
      console.log(`Socket csatlakozva: ${socket.id}`);
      socket.on('disconnect', () => {
        console.log(`Socket lecsatlakozva: ${socket.id}`);
      });
    });

    httpServer.listen(Number(PORT), '0.0.0.0', () => {
      console.log(`Fut a szerver a ${PORT} porton (HTTP + WebSocket)`);
    });
  })
  .catch((error) => {
    console.error('Szerver inditas sikertelen:', error.message);
    process.exit(1);
  });
