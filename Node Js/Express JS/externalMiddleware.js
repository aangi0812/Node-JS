
import express from 'express';
import morgan from 'morgan';
const app = express();

app.use(morgan('dev'));

app.get('/', (req, res) => {
    res.send("<h1>Welcome to the Home Page</h1>");
});
app.get('/user', (req, res) => {
     res.send("<h1>Welcome to the User Page</h1>");
});

app.get('/wait', (req, res) => {
    setTimeout(() => {
     res.send("<h1>Welcome to the Wait Page</h1>");
}, 1000 );
});


app.listen(3400);