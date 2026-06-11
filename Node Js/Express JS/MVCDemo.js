
import express from 'express';
import { handleUser } from './controller/userController.js';
const app = express();

app.set('view engine', 'ejs');

app.get('/user', handleUser);

app.listen(3400);

