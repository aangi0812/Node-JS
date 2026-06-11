import express from 'express';
import { MongoClient ,ObjectId } from 'mongodb';

const dbName ='demo1';
const url = 'mongodb://localhost:27017';
const client = new MongoClient(url);
const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.set('view engine', 'ejs');

client.connect().then(() => {
    const db = client.db(dbName);
    app.get('/student-details', async (req, res) => {
        try {
            const collection = db.collection('students');
            const studentsDetails = await collection.find({}).toArray();
            res.send(studentsDetails);
        } catch (err) {
            console.error(err);
            res.status(500).send('Error fetching students');
        }
    });
    app.get('/', async (req, res) => {
        try {
            const collection = db.collection('students');
            const studentsDetails = await collection.find({}).toArray();            
            res.render('students', { students: studentsDetails });
        } catch (err) {
            console.error(err);
            res.status(500).send('Error fetching students');
        }
    });
    app.get('/add', async (req, res) => {
        res.render('add-student', { student: null });
    });
    app.post('/add-student', async (req, res) => {
        try {
            const collection = db.collection('students');
            const addedStudent = await collection.insertOne(req.body);
            console.log("addedStudent",addedStudent.toArray);
            
            res.send({'message': 'Student added successfully '});

        } catch (err) {
            console.error(err);
            res.status(500).send('Error adding student');
        }
    });
    app.post('/add-students-api', async (req, res) => {
        try {
            if (!req.body.name || !req.body.age || !req.body.email) {
                return res.status(400).send({'message': 'Name, age and email are required'});
            }   
            const collection = db.collection('students');
            await collection.insertOne(req.body);
            res.status(201).send({'message': 'Student added successfully '});

           console.log("req.body",req.body);
            
        } catch (err) {
            console.error(err);
            res.status(500).send('Error adding student');
        }
    });
    // app.delete('/delete/:id', async (req, res) => {
    //     try {
    //         const collection = db.collection('students');
    //         await collection.deleteOne({_id: new ObjectId(req.params.id)});

    //         res.status(200).send({'message': 'Student deleted successfully '});
    //     } catch (err) {
    //         console.log("err",err);
            
    //         console.error(err);
    //         res.status(500).send('Error deleting student');
    //     }
    // });
    
    app.get('/delete/:id', async (req, res) => {
        try {
            const collection = db.collection('students');
            await collection.deleteOne({_id: new ObjectId(req.params.id)});
            res.status(200).send({'message': 'Student deleted successfully '});
        } catch (err) {
            console.log("err",err);
            console.error(err);
            res.status(500).send('Error deleting student');
        }
    });
    app.get('/student/:id', async (req, res) => {
        try {
            const collection = db.collection('students');
             const addedStudent = await collection.findOne({_id: new ObjectId(req.params.id)});
            // res.status(200).send(addedStudent);
            res.render('add-student', { student: addedStudent });
        } catch (err) {
            console.error(err);
            res.status(500).send('Error updating student');
        }
    });
    app.post('/edit/:id', async (req, res) => {
        try {
            if (!req.body.name || !req.body.age || !req.body.email) {
                return res.status(400).send({'message': 'Name, age and email are required'});
            }   
            const collection = db.collection('students');
            await collection.updateOne({_id: new ObjectId(req.params.id)}, {$set: req.body});
            res.status(200).send({'message': 'Student updated successfully '});
            
        } catch (err) {
            console.error(err);
            res.status(500).send('Error updating student');
        }
    });

}).catch(err => {
    console.error('Error connecting to MongoDB', err);
});



app.listen(3200);