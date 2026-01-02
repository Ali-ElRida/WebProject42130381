import express, { json } from "express";
import cors from "cors";
import mysql from "mysql";
import multer from "multer";
import path from "path";
import fs from "fs";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
if (!fs.existsSync("images")) {
    fs.mkdirSync("images", { recursive: true });
    console.log("Created 'images' folder");
}
//upload the file on disk
const storage = multer.diskStorage({
    destination: (req, res, cb) => { //destination (cb[call back function])
        cb(null, 'images/') //cb(error,folderPath)
    },
    filename: (req, file, cb) => { //set the file name to unique file name
        cb(null, file.originalname + "_" + Date.now() + path.extname(file.originalname))
    }
})
//create the multer middleware                                                                                                                                           
const upload = multer(
    {
        storage: storage
    }
)

const db = mysql.createConnection(
    {
        host: "localhost",
        user: "root",
        password: "",
        database: "web2",
    }
);

db.connect((err) => {
    if (err) {
        return console.log("Failed connection to database");
    }
    return console.log("Database is connected successfully");
});

app.post("/register", (req, res) => {
    const { fullName, email, password, phone } = req.body;

    const q = "Insert into register (fullName,email,password,phoneNumber) values (?,?,?,?)"

    db.query(q, [fullName, email, password, phone], (err, result) => {
        if (err) {
            console.log(err)
            return res.status(500).json({ error: err })
        }
        return res.json({
            message: "registration done successfully",
            id: result.insertId
        });
    });
});

app.post("/login", (req, res) => {
    console.log("BODY:", req.body);
    const { email, password } = req.body;
    const q2 = "Select * from `register` where email=? and password=?";

    db.query(q2, [email, password], (err, data) => {
        if (err) return res.status(500).send(err);

        if (data.length > 0) {
            res.json({ success: true, user: data[0] });
        } else {
            res.status(401).json({ success: false });
        }
    });
});

app.post("/images", upload.fields([
    { name: "idCard", maxCount: 1 },
    { name: "solarImage", maxCount: 1 },
    { name: "familyDoc", maxCount: 1 },
    { name: "personalDoc", maxCount: 1 },
    { name: "selfie", maxCount: 1 }
]), (req, res) => {

    const fullName = req.body.fullName;
    const idCard = req.files.idCard[0].filename;
    const solarImage = req.files.solarImage[0].filename;
    const familyDoc = req.files.familyDoc[0].filename;
    const personalDoc = req.files.personalDoc[0].filename;
    const selfie = req.files.selfie[0].filename;
    const q = "INSERT INTO documents(`fullName`, `idCard`, `solarImage`, `familyDoc`,`personalDoc`, `selfie`) VALUES (?,?,?,?,?,?)";

    db.query(q, [fullName, idCard, solarImage, familyDoc, personalDoc, selfie], (err, data) => {
        if (err) return res.send(err);
        return res.json(data);
    });
});
app.listen(5000, () => {
    console.log("Databse is running on port 5000");
});


