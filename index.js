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
const messagesRouter = require('./routes/messages');

// Utils
const jwtTokenUtil = require('./auth/jwtTokenUtil');
const socketUtil = require('./utils/socketUtil');
require('dotenv').config();


/**
 * CONNECTIONS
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
app.use(cors());
app.use(express.json());

// Middleware di autenticazione
app.use((req, res, next) => {

  if (['/users/login', '/users/login/google', '/users/signup', '/'].includes(req.path)) {   //nell'array sono indicati i path esclusi
    return next();
  }

  // Middleware di verifica del token
  jwtTokenUtil.verifyJWTToken(req, res, next);

})

// Home
app.get('/', (req, res) => res.send('WebChat Backend'));

// Router per /users
app.use('/users', userRouter);

// Router per /chats
app.use('/chats', chatsRouter)

// Router per /messages
app.use('/messages', messagesRouter)


/**
 * SOCKET IO
 */

const io = new Server(server, {
  maxHttpBufferSize: 15 * 1024 * 1024,
  cors: {
    origin: "http://localhost:5001",
    methods: ["POST", "PUT", "GET", "DELETE"]
  }
});

// Evento di connessione
io.on("connection", socketUtil.connection);
