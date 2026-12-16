const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const app = express();

const PORT = process.env.WEB_PORT || 9000;
app.listen(PORT, (error) => {
    if (error) {
        console.error(`Could not start the backend on port ${PORT}: ${error.message}`);
        process.exitCode = 1;
        return;
    }
    console.log(`Listening on http://127.0.0.1:${PORT}`);
});

// Middlewares
const bodyParser = require('body-parser');
app.use(
    bodyParser.json({ type: ['application/json', 'text/plain'] }),
    bodyParser.urlencoded({ extended: true })
);

const { randomBytes } = require('node:crypto');
const session = require('express-session');
app.use(session({
    secret: process.env.SESSION_SECRET || randomBytes(32).toString('hex'),
    saveUninitialized: false, // Don't save a session when opening the website as a visitor
    resave: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
        secure: 'auto'
    }
}));

const cors = require('cors');
// CORS for local Vue dev servers (127.0.0.1:5179, localhost:5179, localhost:8080)
const allowedOrigins = new Set([
    'http://127.0.0.1:5179',
    'http://localhost:5179',
    'http://localhost:8080',
    'http://127.0.0.1:8080',
    'https://myrock.mazita.fr'
]);
app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
            return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'DELETE']
}));

// Setup passport for authentification
const auth = require('./utils/users.auth.js');
auth.initializeAuthentications(app);
app.use('/auth', require('./auth/auth.controller.js'));

// Setup additional routes
app.use('/static', express.static(__dirname + '/static'));
app.use('/api/climbing-areas', require('./climbing-areas/climbing-areas.controller.js'));
app.use('/api/routes', require('./routes/routes.controller.js'));
app.use('/api/logbook', require('./logbook/logbook.controller.js'));
app.use('/api/equipment', require('./equipment/equipment.controller.js'));
app.use('/api/users', require('./users/users.controller.js'));

// Default health route
app.get('/', (request, response) => {
    response.send('The myRock backend is running !');
});

// 404 fallback
app.use((request, response) => {
    response.status(404).json({ error: 'Endpoint not found.' });
});

// Global error handler
app.use((err, request, response, next) => {
    console.error(err);
    response.status(err.status || 500).json({
        error: err.message || 'Internal server error.'
    });
});
