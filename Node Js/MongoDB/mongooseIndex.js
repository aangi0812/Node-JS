import mongoose from "mongoose";

import express from "express";
import studentModel from "./model/studentModel.js";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('view engine', 'ejs');
await mongoose.connect('mongodb://localhost:27017/demo1').then(() => {
    console.log("Connected to MongoDB");
}).catch((err) => {
    console.error("Error connecting to MongoDB", err);
});

app.get('/', async (req, res) => {

    const studentData = await studentModel.find({});
    console.log("studentData", studentData);
    res.send(studentData);
});

app.post('/save', async (req, res) => {

    const studentData = await studentModel.insertOne(req.body);
    console.log("studentData", studentData);
    res.send({message : "Student data saved successfully",success: true,data: studentData});
});

app.put('/update/:id', async (req, res) => {

    const studentData = await studentModel.findByIdAndUpdate(req.params.id, req.body);
    console.log("studentData", studentData);
    res.send({message : "Student data updated successfully",success: true,data: studentData});
});
app.delete('/delete/:id', async (req, res) => {

    const studentData = await studentModel.findByIdAndDelete(req.params.id);
    console.log("studentData", studentData);
    res.send({message : "Student data deleted successfully",success: true,data: studentData});
});

app.listen(3400)



// async function connectToMongoDB() {
//     await mongoose.connect('mongodb://localhost:27017/demo1');
//     const schema = mongoose.Schema({
//         name: String,
//         age: Number,
//         email: String
//     });
//     const Student = mongoose.model('students', schema);
//     const students = await Student.find({});
//     console.log(students);
      
// }

// connectToMongoDB();