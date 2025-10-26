import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

// Routeok importálása
import restaurantRouter from './routes/restaurant';
import menuRouter from './routes/menu';
import categoryRouter from './routes/category';

// Routeok
app.use('/api/restaurant', restaurantRouter);
app.use('/api/menu', menuRouter);
app.use('/api/categories', categoryRouter);

// Teszt endpoint
app.get("/", (_req, res) => {
  res.send("Hello!");
});

export default app;
