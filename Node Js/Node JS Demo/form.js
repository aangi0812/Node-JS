const http = require('http')
const fs = require('fs');
const querystring = require('querystring');
const { log } = require('console');

http.createServer((req, resp) => {
    // resp.writeHead(200,{"content-type":'text/html'})
    // if(req.url == "/"){
    // resp.write(`
    //     <form action="/submit" method="post">
    //     <input type="text" name="username" placeholder="Enter Name"/>
    //     <input type="text" name="email" placeholder="Enter Email"/>
    //     <button>Submit</button>
    //     </form>
    //     `);
    // }
    // else if(req.url == '/submit')
    // {
    //     resp.write('<h1>login sucess</h1>')
    // }


    fs.readFile('html/form.html', 'utf-8', (err, data) => {

        if (err) {
            resp.writeHead(500, { "content-type": 'text/plain' })
            resp.write('internal server error')
            resp.end();
            return
        }
        resp.writeHead(200,{"content-type":'text/html'})
        if (req.url == "/") {
            resp.write(data);
        }
        else if (req.url == '/submit') {
            if (req.method === 'POST') {
                let requestBody = [];
                req.on('data', (chunk) => {
                    requestBody.push(chunk);
                });

                req.on('end', () => {
                    requestBody = Buffer.concat(requestBody).toString();
                    const parsedBody = querystring.parse(requestBody);

                    // fs.writeFileSync("text/"+ parsedBody.username + '.txt', `Name: ${parsedBody.username || ''}, Email: ${parsedBody.email || ''}\n`, { flag: 'a' });

                    fs.writeFile(`text/${parsedBody.username}.txt`, `Name: ${parsedBody.username || ''}, Email: ${parsedBody.email || ''}\n`, { flag: 'a' }, (err) => {
                        if (err) {
                            console.error('Error writing to file:', err);
                        } else {
                            console.log('Data successfully written to file');
                        }
                    });
                    resp.write(`<p> Name : ${parsedBody.username || ''}</p><br/>
                        <p> Email : ${parsedBody.email || ''}</p>
                    `);
                    resp.end();
                });
                return; // response will be ended in the 'end' handler
            }
        }
        // resp.end() is handled above for POST '/submit' and after writing `data` for '/'
    })
   

}).listen(5000);