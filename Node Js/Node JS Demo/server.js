const http=require('http')
http.createServer((req,resp)=>{
    resp.write("<h1>Hello this is node js 1 serevr</h1>")
    resp.end("hello");
}).listen(4800);

// http.createServer((req,resp)=>{
//     resp.write("<h1>Hii this is node js 2 server</h1>")
//     resp.end("hello");
// }).listen(5800);