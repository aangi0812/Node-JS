const http = require('http');

http.createServer((req, resp) => {

    console.log(req.url);

    if (req.url == "/") {
        resp.write("<h1>Home page</h1>");
    }
    else if (req.url == "/login") {
        resp.write("<h1>Login page</h1>");
    }
    else {
        resp.write("Other page");
    }

    resp.end();

}).listen(6100)