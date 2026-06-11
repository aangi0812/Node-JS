
import express from 'express';
const app = express();

app.use(express.urlencoded({ extended: false }));
app.set('view engine', 'ejs');

app.get('/', (req, res) => {
    res.render('home', { name: "John", age: 30 });
});


app.get('/add-user', (req, res) => {
    res.render('addUser');
});
app.post('/submit-user', (req, res) => {
    res.render('submitUser', { name: req.body.name, age: req.body.age });
});

app.listen(3200);

