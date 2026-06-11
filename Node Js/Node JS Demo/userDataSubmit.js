
const fs = require('fs');
const querystring = require('querystring');

function userDataSubmit(req, resp) {
    let requestBody = [];
    req.on('data', (chunk) => {
        requestBody.push(chunk);
    });

    req.on('end', () => {
        requestBody = Buffer.concat(requestBody).toString();
        const parsedBody = querystring.parse(requestBody);

        resp.write(`<p> Name : ${parsedBody.username || ''}</p>
                            <p> Email : ${parsedBody.email || ''}</p>
                        `);
        resp.end();
    });
    resp.write(`<h1>Data submitted successfully</h1>`);
}
module.exports = userDataSubmit;