const express = require('express');
const mongoose = require('mongoose'); // interagisce con il moongo db server
const app = express();
const http = require('http');
const cors = require('cors');
const userRouter = require('./routes/users');
require('dotenv').config();
//const port = 3001;


//senza questa stringa, il metodo POST di qualsiasi controller non funziona, perché non vengono riconosciuti i JSONù
app.use(cors());
app.use(express.json());


const { Server } = require('socket.io');
const server = http.createServer(app);



app.get('/', (req, res) => res.send('WebChat Backend'));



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



server.listen(process.env.PORT, () => console.log(`WebChat Server is running on port ${process.env.PORT}...`));





mongoose.connect(process.env.MONGO_URL,{
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;
db.once("open", () => { console.log("Accesso al database effettuato..."); });




//router per user
app.use('/users', userRouter);



