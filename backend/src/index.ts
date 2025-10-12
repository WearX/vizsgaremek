import app from './app';
import connection from './db';

const PORT = process.env.PORT || 3000;

connection.query('SELECT 1')
  .then(() => {
    console.log('Adatbazis kapcsolat OK');
    app.listen(Number(PORT), '0.0.0.0', () => {
      console.log(`Fut a szerver a ${PORT} porton`);
    });
  })
  .catch((error) => {
    console.error('Adatbazis hiba:', error.message);
    process.exit(1);
  });
