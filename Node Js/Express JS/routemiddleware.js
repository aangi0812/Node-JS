
import express from 'express';
const app = express();



function checkAgeRoute(req, res, next){
    if(!req.query.age|| req.query.age < 18){
        res.send("You are not allowed to access this page");
    }
    else{
        next();
    }
}

function checkUrlRoute(req, res, next){
    console.log("checkUrlRoute", req.url);
    next();

}

app.get('/', (req, res) => {
    res.send("<h1>Welcome to the Home Page</h1>");
});
app.get('/user', checkAgeRoute,checkUrlRoute ,(req, res) => {
     res.send("<h1>Welcome to the User Page</h1>");
});
app.get('/login', checkUrlRoute, (req, res) => {
     res.send("<h1>Welcome to the Login Page</h1>");
});
app.post('/admin', checkAgeRoute,checkUrlRoute ,(req, res) => {
     res.send("<h1>Welcome to the Admin Page</h1>");
});


app.listen(3400);