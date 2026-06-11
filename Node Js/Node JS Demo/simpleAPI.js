const http = require('http');
const { json } = require('stream/consumers');

const userData=[
    {
        name:"aangi",
        age:25,
        email:'aangi@test.com'
    },
      {
        name:"yash",
        age:25,
        email:'yash@test.com'
    },
      {
        name:"riya",
        age:25,
        email:'riya@test.com'
    },  {
        name:"kush",
        age:25,
        email:'kush@test.com'
    }
]
http.createServer((req,resp)=>{

    resp.setHeader("conten-Type","application/json")
    resp.write(JSON.stringify(userData));
    resp.end();
}).listen(3001)