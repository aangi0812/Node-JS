import express from 'express';
import path from 'path';
import { MongoClient, ObjectId } from 'mongodb';
import { log } from 'console';
import e from 'express';


const app = express();
app.use(express.static(path.resolve('public')));
const dbName = 'node_todo_project';
const collectionName = 'tasks';
const url = 'mongodb://localhost:27017';
const client = new MongoClient(url);

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
const conection = async () => {
    try {
        const connect = await client.connect();
        return await connect.db(dbName);
    } catch (err) {
        console.error('Error connecting to MongoDB', err);
    }
};

app.get('/', async (req, res) => {
    const db = await conection();
    const collection = db.collection(collectionName);
    const result = await collection.find().toArray();

    res.render('TaskList', { tasks: result });

});
app.get('/add', (req, res) => {
    res.render('addTask');
});

app.get('/update', (req, res) => {
    res.render('updateTask');
});

app.post('/update/:id', async (req, res) => {
    const db = await conection();
    const collection = db.collection(collectionName);
    log(req.body);
    const filter = { _id: new ObjectId(req.params.id) };
    const updateData = { $set: req.body };
    const result = await collection.updateOne(filter, updateData);
    if (result) {
        res.redirect('/');
    }
    else {
        res.send('Error updating task');
    }

});

app.post('/add', async (req, res) => {
    const db = await conection();
    const collection = db.collection(collectionName);
    const result = await collection.insertOne(req.body);
    if (result) {
        res.redirect('/');
    }
    else {
        res.redirect('/add');
    }

});

app.get('/delete/:id', async (req, res) => {
    const db = await conection();
    const collection = db.collection(collectionName);
    const result = await collection.deleteOne({ _id: new ObjectId(req.params.id) });
    if (result) {
        res.redirect('/');
    }
});
app.get('/update/:id', async (req, res) => {
    const db = await conection();
    const collection = db.collection(collectionName);
    const result = await collection.findOne({ _id: new ObjectId(req.params.id) });
    if (result) {
        res.render('updateTask', { task: result });
    } else {
        res.redirect('/');
    }
});


app.post('/multi-delete', async (req, res) => {
    const db = await conection();
    const collection = db.collection(collectionName);
    let ids = undefined;
    if (Array.isArray(req.body.selectedTasks)) {
        ids = req?.body?.selectedTasks.map((id) => new ObjectId(id));
    }
    else {
        ids = [new ObjectId(req.body.selectedTasks)]
    }

    const filter = { _id: { $in: ids } };
    const result = await collection.deleteMany(filter);
    if (result) {
        res.redirect('/');
    }
    else {
        res.send('Error updating task');
    }

});
app.listen(3200);