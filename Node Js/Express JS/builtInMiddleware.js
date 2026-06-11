
import e from 'express';
import express from 'express';
const app = express();

//built in middleware
app.use(express.urlencoded({extended:false}));
app.use(express.static('public'));



app.get('/', (req, res) => {
    res.send("<h1>Welcome to the Home Page</h1>");
});
app.get('/users',(req, res) => {
     res.send("<h1>Welcome to the Users Page</h1>");
});

app.get('/login', (req, res) => {
     res.send(`<form action="/submit" method="post">
  <input type="text" name="username" placeholder="Username"><br/><br/>
  <input type="password" name="password" placeholder="Password"><br/><br/>
  <button type="submit">Login</button>
</form>`);
});
app.post('/submit', (req, res) => {
    console.log("Form submitted",req.body);
     res.send("<h1>Welcome to the Submit Page</h1>");
});


app.listen(3400);