// port in teRMINAL AND DYNMICE PORT

const http =require('http')
const arg =process.argv;
console.log("-------------",arg[2])
const port = arg[2]
http.createServer((req,resp)=>{
    resp.write('testing');
    resp.end();
}).listen(port)


