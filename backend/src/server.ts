import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/database.js';
import authRoutes from './routes/auth.js';
import propertyRoutes from './routes/properties.js';
import roomTypeRoutes from './routes/roomTypes.js';
import bookingRoutes from './routes/bookings.js';
import paymentRoutes from './routes/payments.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();

// Get current directory in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ PORT
const PORT: number = parseInt(process.env.PORT || '5000', 10);

// ✅ CORS
app.use(
cors({
origin: true,
credentials: true,
})
);

// ✅ Body parser with increased size limits
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ✅ Static files serving for uploads
app.use('/uploads', express.static(path.join(__dirname, '../../public/uploads')));

// ✅ ROUTES

// Auth
app.use('/api/auth', authRoutes);

// 🔥 IMPORTANT: SAME ROUTE FOR BOTH
app.use('/api/properties', propertyRoutes);
app.use('/api/resorts', propertyRoutes); // reuse same

// Rooms
app.use('/api/rooms', roomTypeRoutes);

// Bookings
app.use('/api/bookings', bookingRoutes);

// Payments
app.use('/api/payments', paymentRoutes);

// ✅ Health check
app.get('/api/health', (req: Request, res: Response) => {
res.status(200).json({
status: 'OK',
message: 'Backend is running',
});
});

// ✅ 404 handler
app.use((req: Request, res: Response) => {
res.status(404).json({
success: false,
message: 'Route not found',
});
});

// ✅ Error handler
app.use(errorHandler);

// ✅ Start server
let serverInstance: any;

const startServer = async () => {
  try {
    await connectDB();
    
    serverInstance = app.listen(PORT, () => {
      console.log(`\n🚀 Backend running on http://localhost:${PORT}`);
      console.log(`📝 API: http://localhost:${PORT}/api\n`);
    });

    // ✅ Handle port already in use
    serverInstance.on('error', (error: any) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} already in use`);
        process.exit(1);
      }
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// ✅ Graceful shutdown
process.on('SIGINT', () => {
console.log('\n🛑 Shutting down...');
if (serverInstance) {
  serverInstance.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
}
});
