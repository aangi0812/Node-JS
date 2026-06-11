import express from 'express';
import multer from 'multer';

const app = express();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage });

app.set('view engine', 'ejs');
app.get('/', (req, res) => {
    res.render('uploadFile');
});

app.post('/upload', upload.single('file'), (req, res) => {
    res.send({
        message: 'File uploaded successfully!',
        info: req.file
    });
});
app.listen(3200);