/**
 * IMPORTS
 */

const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const cors = require('cors');

// Socket IO
const { Server } = require('socket.io');

// Controllers
const messageController = require('./controllers/messages')
const userController = require('./controllers/users')
require('dotenv').config();

// Routes
const userRouter = require('./routes/users');
const chatsRouter = require('./routes/chats');
const messagesRouter = require('./routes/messages');

// Utils
const jwtTokenUtil = require('./auth/jwtTokenUtil');
const BaseResponse = require('./utils/BaseResponse');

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
  cors: {
    origin: "http://localhost:3000", //url del react app
    methods: ["POST", "PUT", "GET", "DELETE"]
  }
});

// Evento di connessione
io.on("connection", (socket) => {

  console.log(`\nUser Connected: ${socket.id}`);

  const jwt = socket.handshake.query['jwt'];

  userController.setOnline(jwt, true)

  socket.on("joinChat", (data) => {
    socket.join(data); // data è il chatId
    console.log(`User with ID: ${socket.id} joined chat ${data} `);

  });

  // Evento di invio di un messaggio
  socket.on("sendMessage", async (data) => {

    let response = jwtTokenUtil.verifyJWTTokenSocket(data.jwtToken)

    if (!response.error) {
      response = await messageController.createMessage(data)
    }

    socket.to(data.chatId).emit("receivedMessage", response)

  });

  // Evento di disconnessione dal server
  socket.on("disconnect", () => {

    console.log(`User Disconnected: ${socket.id}`);

    userController.setOnline(jwt, false)

  });
});
