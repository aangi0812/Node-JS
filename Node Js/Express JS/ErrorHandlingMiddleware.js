
import express from 'express';
const app = express();



app.get('/', (req, res) => {
    res.send("<h1>Welcome to the Home Page</h1>");
});
app.get('/user', (req, res) => {
    //  res.send1("<h1>Welcome to the User Page</h1>"); // error handling 
     res.send("<h1>Welcome to the User Page</h1>");
});
app.get('/error', (req, res,next) => {
    const error = new Error("This is a custom error");
    error.status = 400;
    next(error);
});

function errorHandler(err, req, res, next){
    console.log("Error Handler", err);
    res.status(err.status || 500).send("Something went wrong");
}

app.use(errorHandler);

app.listen(3400);