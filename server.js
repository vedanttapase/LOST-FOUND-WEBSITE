const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3001;

// 1. CREATE UPLOADS FOLDER IF IT DOESN'T EXIST
const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir);
}

// 2. MIDDLEWARE
app.use(cors()); // Crucial for frontend-backend communication
app.use(express.json()); // To parse JSON bodies
app.use('/uploads', express.static('uploads')); // Makes the images accessible via URL

// 3. STORAGE CONFIGURATION FOR IMAGES
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        // Saves file as "timestamp-filename" (e.g., 162548239-phone.jpg)
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });

// 4. TEMPORARY DATABASE (Resets when server restarts)
let lostItems = [
    {
        id: 1,
        name: "Blue Wallet",
        type: "Personal",
        description: "Leather wallet with some cards inside.",
        location: "Central Park",
        contact_email: "test@example.com",
        photo: null,
        status: "lost",
        date_reported: new Date()
    }
];

// 5. API ROUTES

// Get all items
app.get('/api/items', (req, res) => {
    res.json(lostItems);
});

// Get a single item by ID
app.get('/api/items/:id', (req, res) => {
    const item = lostItems.find(i => i.id === parseInt(req.params.id));
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
});

// Post a new lost item (supports photo upload)
app.post('/api/items', upload.single('photo'), (req, res) => {
    const { name, type, description, location, contact_email } = req.body;
    
    const newItem = {
        id: lostItems.length + 1,
        name,
        type,
        description,
        location,
        contact_email,
        // If a file was uploaded, create a full URL for it
        photo: req.file ? `http://localhost:${PORT}/uploads/${req.file.filename}` : null,
        status: "lost",
        date_reported: new Date()
    };

    lostItems.push(newItem);
    res.status(201).json(newItem);
});

// Mark an item as found
app.put('/api/items/:id/found', (req, res) => {
    const item = lostItems.find(i => i.id === parseInt(req.params.id));
    if (item) {
        item.status = 'found';
        res.json(item);
    } else {
        res.status(404).json({ message: "Item not found" });
    }
});

// 6. START SERVER
app.listen(PORT, () => {
    console.log(`
    ✅ Backend is running!
    📡 URL: http://localhost:${PORT}
    📂 Images stored in: /uploads
    `);
});