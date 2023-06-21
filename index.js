const express = require('express');
const mongoose = require('mongoose'); // interagisce con il moongo db server
const app = express();
const http = require('http');
const cors = require('cors');
const userRouter = require('./routes/users');
const chatsRouter = require('./routes/chats')
const { Server } = require('socket.io');
const { verifyJWTToken } = require('./auth/jwtTokenUtil');
require('dotenv').config();
const PORT = 3000;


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


app.get('/', (req, res) => res.send('WebChat Backend'));

// Middleware di autenticazione
app.use((req, res, next) => {

  if (['/user/login', '/user/signup', '/'].includes(req.path)) {   //nell'array sono indicati i path esclusi
    return next();
  }

  //middleware di verifica del token
  verifyJWTToken(req, res, next);

})

//router per user
app.use('/user', userRouter);

// Router per le chat
app.use('/chats', chatsRouter)


/*
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3001",
    methods: ["GET", "POST", "PUT"]
  }
});
*/



/*
//socket io funziona tramite gli eventi
io.on("connection", (socket) => {
  console.log(`\nUser connected: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log("User Disconnected", socket.id);
  });
});
*/




