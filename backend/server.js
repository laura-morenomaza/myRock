const dotenv = require('dotenv');
dotenv.config();

// Create express.js webapp
const express = require('express');
const app = express();
// app.set("view engine", "ejs"); // no server rendering, no problem
// app.set("views", "views"); // no server rendering, no problem
// Keep this prototype local until administrator authentication is enabled.
app.listen(process.env.WEB_PORT, '127.0.0.1',
    function() { console.log("Listening on "+process.env.WEB_PORT); }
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

// setup CORS = Cross Origin Resource Sharing (needed for cross-origin API)
const cors = require('cors');
// app.use(cors()); // not enough!
// "when responding to a credentialed request, server must specify a domain, and cannot use wild carding"
app.use(cors({ origin: "http://127.0.0.1:5179", credentials: true, methods: [ 'GET', 'POST', 'DELETE' ] }));

// setup passport = authentication
// const auth = require("./utils/users.auth"); 
// auth.initializeAuthentications(app); 
// app.use("/auth", require("./controllers/auth.route"));

// setup additional routes
app.use("/static", express.static(__dirname + '/static'));  
app.use('/api/climbing-areas', require('./controllers/climbing-areas.route.js'));
app.use('/api/routes', require('./controllers/routes.route.js'));
app.use('/api/logbook', require('./controllers/logbook.route.js'));

// Setup default route = 'GET' as a HTTP VERB, not as a 'getter' of some data!
app.get('/', (request, response) => { 
    let clientIp = request.ip;
    response.send("The myRock backend is running !");
    response.end(); // optional = close response manually
});
