const http=require('http')
const age= 28
const server = http.createServer((req,resp)=>{
    resp.setHeader("Content-Type","text/html")
    // resp.write("<h2>Hello Aangi</h2>")
    resp.write(`
        <html>
        <head></head>
        <body>
         <h1>Hello Aangi</h1>
         <h2>`+age+`</h2>
         <h2>`+new Date()+`</h2>
        </body>
        </html>
       `)
    resp.end();
    // process.exit()
})

server.listen(4800);