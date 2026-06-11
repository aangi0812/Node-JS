const http = require('http');
const fs = require('fs');
const path = require('path');
const querystring = require('querystring');

const server = http.createServer((req, res) => {
    const url = req.url;
    const method = req.method;

    if (url === '/' || url === '/home') {
        fs.readFile(path.join(__dirname, 'html', 'home.html'), 'utf8', (err, data) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('Internal Server Error');
                return;
            }
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(data);
        });
        return;
    }

    if (url === '/form' && method === 'GET') {
        fs.readFile(path.join(__dirname, 'html', 'form.html'), 'utf8', (err, data) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('Internal Server Error');
                return;
            }
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(data);
        });
        return;
    }

    if (url === '/submit' && method === 'POST') {
        let body = [];
        req.on('data', (chunk) => body.push(chunk));
        req.on('end', () => {
            body = Buffer.concat(body).toString();
            const parsed = querystring.parse(body);
            const username = parsed.username || 'anonymous';
            const email = parsed.email || '';
            const content = `Name: ${username}, Email: ${email}\n`;
            const filePath = path.join(__dirname, 'text', `${username}.txt`);
            fs.writeFile(filePath, content, { flag: 'a' }, (err) => {
                if (err) console.error('Error writing file:', err);
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(`<h1>Form submitted</h1><p>Name: ${username}</p><p>Email: ${email}</p>`);
            });
        });
        return;
    }

    // Not found
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
});

server.listen(3001);