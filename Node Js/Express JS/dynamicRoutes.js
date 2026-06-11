
import express from 'express';
const app = express();


app.get('/', (req, res) => {
    const users =['anil', 'suresh', 'kumar'];
    let data = `<ul>`;
    for (let user of users) {
        data += `<li><a href="/user/${user}">${user}</a></li>`;
    }
    data += `</ul>`;
    res.send(data);
});

app.get('/user/:name', (req, res) => {
    const userName = req.params.name;
    res.send(`User Page for ${userName}`);
});

app.listen(3200);

