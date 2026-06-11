import express from "express";    
const app = express();

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

app.get("/login", (req, res) => {
    res.render('login');
});
app.post("/profile", (req, res) => {
    res.setHeader('Set-Cookie', 'login=true');
    res.setHeader('Set-Cookie', `username=${req.body.username}`);
    res.render('profile', { username: req.body.username });
});
app.get('/home', (req, res) => {
    let cookiesData = req.get('cookie');
    cookiesData = cookiesData.split(';');
    cookiesData =cookiesData[1].split('=');
    console.log(cookiesData[1]);
   
    res.send(`Welcome to the home page! ${cookiesData[1]}`);
});

app.listen(3200);