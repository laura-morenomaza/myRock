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

// *** SETUP MIDDLEWARES ***
// app.use(callbackFunction1, callbackFunction2, callbackFunction3)
// app.use(routeBase, callback);

// setup form input (create request.body from POST data or json in the http request)
const bodyParser = require("body-parser");
app.use(bodyParser.json({ type: ["application/json", "text/plain"] }), bodyParser.urlencoded({ extended: true }));

// setup serverside session storage
const { randomBytes } = require("node:crypto");
const session = require("express-session");
app.use(session({
    secret: process.env.SESSION_SECRET || randomBytes(32).toString("hex"),
    saveUninitialized: true,
    cookie: { maxAge: 1000 * 60 * 60 * 24, httpOnly: true, secure: "auto" },
    resave: false
})); 
// if (request.session.cart===undefined) request.session.cart = [];
// request.session.cart.push("xxxx");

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

// Static files and Climbing Areas API router
app.use('/static', express.static(__dirname + '/static'));

// setup additional routes
app.use("/static", express.static(__dirname + '/static'));  
app.use('/api/climbing-areas', require('./controllers/climbing-areas.route.js'));
app.use('/api/routes', require('./controllers/routes.route.js'));
app.use('/api/logbook', require('./controllers/logbook.route.js'));

const climbingAreasRouter = require('./controllers/climbing-areas.route.js');
app.use('/api/climbing-areas', climbingAreasRouter);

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

app.listen(PORT, '127.0.0.1', (error) => {
    if (error) {
        console.error(`Could not start the backend on port ${PORT}: ${error.message}`);
        process.exitCode = 1;
        return;
    }
    console.log(`Listening on http://127.0.0.1:${PORT}`);
});
