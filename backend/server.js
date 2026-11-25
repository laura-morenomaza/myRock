const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const bodyParser = require('body-parser');
const { randomBytes } = require('node:crypto');
const session = require('express-session');
const cors = require('cors');

const app = express();
const PORT = process.env.WEB_PORT || 9000;

// Parse JSON, plain-text JSON (Step04 convention), and URL-encoded form bodies.
app.use(
    bodyParser.json({ type: ['application/json', 'text/plain'] }),
    bodyParser.urlencoded({ extended: true })
);

// Server-side session storage
app.use(session({
    secret: process.env.SESSION_SECRET || randomBytes(32).toString('hex'),
    saveUninitialized: true,
    resave: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
        secure: 'auto'
    }
}));

// CORS for local Vue dev servers (127.0.0.1:5179, localhost:5179, localhost:8080)
const allowedOrigins = new Set([
    'http://127.0.0.1:5179',
    'http://localhost:5179',
    'http://localhost:8080',
    'http://127.0.0.1:8080'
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

// setup passport = authentication (left commented for the auth branch)
// const auth = require("./utils/users.auth");
// auth.initializeAuthentications(app);
// app.use("/auth", require("./controllers/auth.route"));

// Static files and API routers (Climbing Areas & Equipment)
app.use('/static', express.static(__dirname + '/static'));
///////////////////////////////
// const climbingAreasRouter = require('./controllers/climbing-areas.route.js');
// app.use('/myrockapi', climbingAreasRouter);
// app.use('/climbing-areas', climbingAreasRouter);

app.use('/api/equipment', require('./controllers/equipment.route.js'));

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

app.listen(PORT, '127.0.0.1', () => {
    console.log(`Listening on http://127.0.0.1:${PORT}`);
});
