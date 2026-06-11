import express from "express";    
import nodemailer from "nodemailer";
const app = express();
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { 
        user: 'aangishah.softvan@gmail.com',
        pass: 'yeqv orcd mspt gqlv'
    }
});

app.set('view engine', 'ejs');
//send mail with from 
// app.use(express.urlencoded({ extended: true }));
//send mail with api 
app.use(express.json());


app.get("/mail", (req, res) => {
    res.render('emailform');
});
app.post("/submit-mail", (req, res) => {
    console.log(req.body);

    const mailOptions = {
        from: 'aangishah.softvan@gmail.com',
        to: req.body.email,
        subject: req.body.subject,
        text: req.body.message
    };
    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.error(error);
            res.status(500).send('Error sending mail');
        } else {
            console.log(info);
            res.send(`Mail sent to ${req.body.email} successfully!`);
        }
    });
});

app.listen(3200);