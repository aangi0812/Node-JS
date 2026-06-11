
import express from 'express';
const app = express();

//aplication level middleware
// app.use((req, res, next) =>{
//     console.log("Route is accessed");
//     next();
// });

// function agecheck(req, res, next){
//     if(!req.query.age < 18 || req.query.age < 18){
//         res.send("You are not allowed to access this page");
//     }
//     else{
//         next();
//     }
// }
// app.use(agecheck);

function ipcheck(req, res, next){
    const ip = req.socket.remoteAddress;
  console.log("idcheck", ip);
  if(ip.includes("192.168.10.38")){
      res.send("You are not allowed to access this page");
      
  }
  else{
    next();
  }
}
app.use(ipcheck);


app.get('/', (req, res) => {
    res.send("<h1>Welcome to the Home Page</h1>");
});
app.get('/user', (req, res) => {
     res.send("<h1>Welcome to the User Page</h1>");
});
app.post('/product', (req, res) => {
     res.send("<h1>Welcome to the Product Page</h1>");
});


app.listen(3400);


