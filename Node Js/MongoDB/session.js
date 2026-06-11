import express from "express";   
import session from "express-session"; 
const app = express();

app.use(session({
    secret: 'firstapp',
    // resave: false,
    // saveUninitialized: true,
    // cookie: { secure: false } 
}));

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

app.get("/login", (req, res) => {
    res.render('login');
});
app.post("/profile", (req, res) => {
    req.session.data=req.body;
    console.log(req.session.data);
    
    res.render('profile', { username: req.session.data.username });
});
app.get('/home', (req, res) => {
    console.log(req.session.data);
    res.send(`Welcome to the home page! ${req.session.data.username}`);
});


app.listen(3200);