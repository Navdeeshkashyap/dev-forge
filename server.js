const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const app       = require('./app');
const connectDB = require('./config/db');
const registerTicketSockets = require('./sockets/ticketSocket');

const server = http.createServer(app);
const io     = new Server(server);

// Register all Socket.io event handlers
registerTicketSockets(io);

// Make io accessible inside controllers via req.app.get('io')
app.set('io', io);

const PORT = process.env.PORT || 3000;

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`\nResolve running on http://localhost:${PORT}\n`);
    });
  })
  .catch((err) => {
    console.error('[startup] MongoDB connection failed:', err.message);
    process.exit(1);
  });
