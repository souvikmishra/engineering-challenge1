const express = require('express');
const net = require('net');
const morgan = require('morgan');
const cors = require('cors');
const path = require('path');

require('dotenv').config();

const app = express();
const PORT = parseInt(process.env.PORT, 10) || 3001;

function findAvailablePort(startPort, maxPort = startPort + 50) {
    return new Promise((resolve, reject) => {
        const server = net.createServer();
        server.unref();
        server.on('error', (err) => {
            if (err.code === 'EADDRINUSE' && startPort < maxPort) {
                resolve(findAvailablePort(startPort + 1, maxPort));
            } else {
                reject(err);
            }
        });
        server.listen(startPort, () => {
            server.close(() => resolve(startPort));
        });
    });
}

(async () => {
    const port = await findAvailablePort(PORT);

    // Middleware
    app.use(cors({ origin: `http://localhost:${port}` }));
    app.use(express.json());
    app.use(morgan('dev'));
    app.use(require('./middleware/logger'));

    // Routes
    app.use('/api/items', require('./routes/items'));
    app.use('/api/stats', require('./routes/stats'));
    app.use('/api/usdc', require('./routes/usdc'));

    if (process.env.MONGO_URI) {
        require('./config/dbHandler.js').connect();
    } else {
        console.log('MONGO_URI not set — skipping DB connection');
    }

    // Serve static files in production
    if (process.env.NODE_ENV === 'production') {
        app.use(express.static('client/build'));
        app.get('*', (req, res) => {
            res.sendFile(path.resolve(__dirname, 'client', 'build', 'index.html'));
        });
    }

    // Start server
    app.listen(port, () => {
        console.log(`Backend running on http://localhost:${port}`);
    });
})();