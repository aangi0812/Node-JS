//Vanilla JS - type commonjs
// const express = require('express');

//ECMAScript - type module
// import express from 'express';
// import { home } from './pages/home.js';

// const app = express();

// app.get('/', (req, res) => {
//   res.send(home());
// });
// app.get('/about', (req, res) => {
//   res.send('About Page');
// });
// app.get('/contact', (req, res) => {
//   res.send('Contact Page');
// });
// app.listen(3200);


// import express from 'express';
// import { home } from './pages/home.js';
// import { login } from './pages/login.js';
// import { submit } from './pages/submit.js';
// const app = express();

// app.get('/', (req, res) => {
//   res.send(home());
// });
// app.get('/login', (req, res) => {
//   res.send(login());
// });
// app.post('/submit', (req, res) => {
//   res.send(submit());
// });

// app.listen(3200);


import express from 'express';
import path from 'path';

const app = express();
const absolutePath = path.resolve('html');

const staticPath = path.resolve('public');
app.use(express.static(staticPath));

app.get('/', (req, res) => {
    res.sendFile(absolutePath + "/home.html");
});
app.get('/login', (req, res) => {
    res.sendFile(absolutePath+ "/login.html");
});
app.post('/submit', (req, res) => {
    res.sendFile(absolutePath+ "/dashboard.html");
});

//middleware for 404 page
app.use((req, res) => {
    res.status(404).sendFile(absolutePath + "/404Page.html");
});

app.listen(3200);




