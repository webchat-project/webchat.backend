const express = require('express');
const app = express();
const port = 8080;

app.get('/', (req, res) => res.send('WebChat Backend'));

app.listen(port, () => console.log(`WebChat Backend is running on port ${port}`));