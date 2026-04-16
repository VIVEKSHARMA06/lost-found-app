/**
 * ============================================================
 * Lost & Found Portal — Express Server
 * ============================================================
 * This is the main entry point for the application.
 * It sets up Express, connects to MongoDB, and serves the app.
 * ============================================================
 */

// ─── LOAD ENVIRONMENT VARIABLES ──────────────────────────────
// dotenv reads the .env file and makes variables available via process.env
require('dotenv').config();

// ─── IMPORT DEPENDENCIES ────────────────────────────────────
const express = require('express');     // Web framework
const mongoose = require('mongoose');   // MongoDB ODM (Object Data Modeling)
const cors = require('cors');           // Cross-Origin Resource Sharing
const path = require('path');           // File path utilities

// ─── CREATE EXPRESS APP ──────────────────────────────────────
const app = express();

// ─── MIDDLEWARE ──────────────────────────────────────────────
// Parse JSON bodies (for POST/PATCH requests)
app.use(express.json());

// Enable CORS (allows requests from different origins)
app.use(cors());

// Serve static files (HTML, CSS, JS) from the "public" folder
app.use(express.static(path.join(__dirname, 'public')));

// ─── API ROUTES ──────────────────────────────────────────────
// All item-related API endpoints are in routes/items.js
const itemRoutes = require('./routes/items');
app.use('/api/items', itemRoutes);

// ─── CONNECT TO MONGODB & START SERVER ───────────────────────
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

// Check if MongoDB URI is provided
if (!MONGODB_URI) {
    console.error('❌ ERROR: MONGODB_URI is not defined in .env file!');
    console.error('   Please add your MongoDB Atlas connection string to the .env file.');
    process.exit(1);
}

// Connect to MongoDB Atlas
mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log('✅ Connected to MongoDB Atlas successfully!');

        // Start the server only after database is connected
        app.listen(PORT, () => {
            console.log(`🚀 Server is running on http://localhost:${PORT}`);
            console.log(`📂 Serving frontend from /public folder`);
        });
    })
    .catch((error) => {
        console.error('❌ Failed to connect to MongoDB:', error.message);
        console.error('   Please check your MONGODB_URI in the .env file.');
        process.exit(1);
    });
