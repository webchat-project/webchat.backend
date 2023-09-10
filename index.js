/**
 * IMPORTS
 */
const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const cors = require('cors');

// Socket IO
const { Server } = require('socket.io');

// Routes
const userRouter = require('./routes/users');
const chatsRouter = require('./routes/chats');
const authRouter = require('./routes/auth');

// Utils
const jwtTokenUtil = require('./utils/jwtTokenUtil');
const socketUtil = require('./utils/socketUtil');
require('dotenv').config();


/**
 * CONNECTIONS 2.00
 */

// MongoDB
const db = mongoose.connection;
mongoose.connect(process.env.MONGO_URL, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
db.once("open", () => { console.log("Accesso al database effettuato..."); });

// Server
const app = express();
const server = http.createServer(app);
server.listen(process.env.PORT, () => console.log(`WebChat Server is running on port ${process.env.PORT}...`));


/**
 * MIDDLEWARES
 */
// Middlewares per la gestione dei CORS e delle risposte
app.use(cors({
  origin: "http://localhost:3000",
  methods: ["POST", "PUT", "GET", "DELETE"]
}));
app.use(express.json());

// Middleware di verifica del token
app.use((req, res, next) => {

  // Path esclusi dalla verifica del token
  if (['/auth/login', '/auth/login/google', '/auth/signup', '/auth/signup/verify', '/'].includes(req.path)) {
    return next();
  }

  // Middleware di verifica del token
  jwtTokenUtil.verifyJWTToken(req, res, next);

});

// Home
app.get('/', (req, res) => res.send('WebChat Backend'));

// Router per /auth
app.use('/auth', authRouter);

// Router per /users
app.use('/users', userRouter);

// Router per /chats
app.use('/chats', chatsRouter);


/**
 * SOCKET IO
 */
const io = new Server(server, {
  maxHttpBufferSize: 15 * 1024 * 1024, // Dimensione massima messaggio ricevuto 15MB
  cors: {
    origin: "http://localhost:3000",
    methods: ["POST", "PUT", "GET", "DELETE"]
  }
});

// Evento di connessione
io.on("connection", socketUtil.connection);
