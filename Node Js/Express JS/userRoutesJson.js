
import express from 'express';
import userData from './users.json' with { type: 'json' };
const app = express();



app.get('/', (req, res) => {
    res.send(userData);
});

app.get('/user/:id', (req, res) => {
    const userId = req.params.id;
    const user = userData.find(u => u.id === userId);
    if (user) {
        res.send(user);
    } else {
        res.status(404).send('User not found');
    }
});

app.get('/user-name/:name', (req, res) => {
    const userName = req.params.name;
    const user = userData.find(u => u.name === userName);
    if (user) {
        res.send(user);
    } else {
        res.status(404).send('User not found');
    }
});

app.listen(3200);

