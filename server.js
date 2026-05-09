require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./db");
const app = express();
app.use(cors());
app.use(express.json());

app.post("/addSchool", (req, res) => {

    const { name, address, latitude, longitude } = req.body;
    if(!name || !address || latitude == null || longitude == null) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }
    const sql =
        "INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)";
    db.query(sql, [name, address, latitude, longitude], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Database error",
                error: err
            });
        }

        res.json({
            message: "School added successfully"
        });

    });

});

app.get("/listSchools", (req, res) => {

    const userLat = parseFloat(req.query.latitude);
    const userLon = parseFloat(req.query.longitude);

    if (isNaN(userLat) || isNaN(userLon)) {
        return res.status(400).json({
            message: "Invalid coordinates"
        });
    }

    const sql = "SELECT * FROM schools";

    db.query(sql, (err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Database error"
            });
        }

        const sortedSchools = results.map((school) => {

            const distance = Math.sqrt(
                Math.pow(userLat - school.latitude, 2) +
                Math.pow(userLon - school.longitude, 2)
            );

            return {
                ...school,
                distance
            };
        });
        sortedSchools.sort((a, b) => a.distance - b.distance);

        res.json(sortedSchools);
    });

});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});