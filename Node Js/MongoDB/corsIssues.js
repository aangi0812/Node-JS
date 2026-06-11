import express from "express";
import cors from "cors";

const app = express();
app.use(cors());


app.get('/test', (req, res) => {
    res.send({
        message: 'CORS is working!'
    });
});
app.listen(3200)