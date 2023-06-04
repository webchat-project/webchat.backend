const express = require('express');
const mongoose = require('mongoose')
const app = express();
const users = require('./routes/users')
const port = 8080;

app.get('/', (req, res) => res.send('WebChat Backend'));

app.listen(port, () => console.log(`WebChat Backend is running on port ${port}`));