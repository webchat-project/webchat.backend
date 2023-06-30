const express = require('express');
const mongoose = require('mongoose'); // interagisce con il moongo db server
const app = express();
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const messageController = require('./controllers/messages')
const userController = require('./controllers/users')
require('dotenv').config();

//routes
const userRouter = require('./routes/users');
const chatsRouter = require('./routes/chats');
const messagesRouter = require('./routes/messages');
const jwtTokenUtil = require('./auth/jwtTokenUtil');
const BaseResponse = require('./utils/BaseResponse');

//senza questa stringa, il metodo POST di qualsiasi controller non funziona, perché non vengono riconosciuti i JSON
app.use(cors());
app.use(express.json());

// Server
const server = http.createServer(app);
server.listen(process.env.PORT, () => console.log(`WebChat Server is running on port ${process.env.PORT}...`));

// MongoDB
const db = mongoose.connection;
mongoose.connect(process.env.MONGO_URL, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
db.once("open", () => { console.log("Accesso al database effettuato..."); });


// Middleware di autenticazione
app.use((req, res, next) => {

  if (['/users/login', '/users/login/google', '/users/signup', '/'].includes(req.path)) {   //nell'array sono indicati i path esclusi
    return next();
  }

  //middleware di verifica del token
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






const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", //url del react app
    methods: ["POST", "PUT", "GET", "DELETE"]
  }
});





//socket io funziona tramite gli eventi
io.on("connection", (socket) => {

  console.log(`\nUser Connected: ${socket.id}`);

  const jwt = socket.handshake.query['jwt'];

  userController.setOnline(jwt, true)

  socket.on("joinChat", (data) => {
    socket.join(data); // data è il chatId
    console.log(`User with ID: ${socket.id} joined chat ${data} `);

  });

  socket.on("sendMessage", async (data) => {

    //data = { description: input, chatId: userData.chatId, jwtToken: userData.jwt }

    let response = jwtTokenUtil.verifyJWTTokenSocket(data.jwtToken)

    if (!response.error) {
      response = await messageController.createMessage(data)
    }

    socket.to(data.chatId).emit("receivedMessage", response)

  });


  //disconnessione dal server
  socket.on("disconnect", () => {

    console.log(`User Disconnected: ${socket.id}`);

    userController.setOnline(jwt, false)

  });
});
