const express = require('express');
const mongoose = require('mongoose')
const app = express();
const users = require('./routes/users')
const port = 8080;

app.get('/', (req, res) => res.send('WebChat Backend'));

app.listen(port, () => console.log(`WebChat Backend is running on port ${port}`));
mongoose.connect("mongodb+srv://USERNAME:PASSWORD@progettoweb.9eqm2hf.mongodb.net/?retryWrites=true&w=majority")
const db = mongoose.connection;
db.once("open", () => { console.log("accesso al database effettuato")})

//senza questa stringa, il metodo POST di qualsiasi controller non funziona, perché non vengono riconosciuti i JSON
app.use(express.json());

app.use('/users', users)