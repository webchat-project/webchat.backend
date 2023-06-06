const express = require('express');
const mongoose = require('mongoose');
const app = express();
const http = require('http');
const cors = require('cors');
const users = require('./routes/users');
const port = 3001;


const { Server } = require('socket.io');
const server = http.createServer(app);



app.get('/', (req, res) => res.send('WebChat Backend'));




const io = new Server(server, {
  cors: {
    origin: "http://localhost:5000",
    methods: ["GET", "POST", "PUT"]
  }
});



//socket io funziona tramite gli eventi
io.on("connection", (socket) => {
  console.log(`\nUser connected: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log("User Disconnected", socket.id);
  });
});




server.listen(port, () => console.log(`WebChat Server is running on port ${port}...`));


mongoose.connect("mongodb+srv://prova:prova@progettoweb.9eqm2hf.mongodb.net/?retryWrites=true&w=majority");
const db = mongoose.connection;
db.once("open", () => { console.log("accesso al database effettuato"); });

//senza questa stringa, il metodo POST di qualsiasi controller non funziona, perché non vengono riconosciuti i JSON
app.use(express.json());
app.use(cors());

app.use('/users', users);



