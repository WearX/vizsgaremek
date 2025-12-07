import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app';
import connection from './db';
import { setIO } from './socket';

const PORT = process.env.PORT || 3000;

connection.query('SELECT 1')
  .then(() => {
    console.log('Adatbazis kapcsolat OK');

    const httpServer = createServer(app);

    const io = new SocketIOServer(httpServer, {
      cors: {
        origin: '*',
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
