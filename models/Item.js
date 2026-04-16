/**
 * ============================================================
 * Item Model — Mongoose Schema for Lost & Found Items
 * ============================================================
 * Defines the structure of each item stored in MongoDB.
 * Fields: title, description, location, type, userName, contact, date
 * ============================================================
 */

// Import mongoose to create the schema
const mongoose = require('mongoose');

// Define the schema (structure) for each item
const itemSchema = new mongoose.Schema({
    // Title of the item (e.g., "Blue Backpack")
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true
    },

    // Detailed description of the item
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true
    },

    // Where the item was lost or found
    location: {
        type: String,
        required: [true, 'Location is required'],
        trim: true
    },

    // Type: either "lost" or "found"
    type: {
        type: String,
        required: [true, 'Type is required'],
        enum: ['lost', 'found'],   // Only allow these two values
        default: 'lost'
    },

    // Name of the person reporting the item
    userName: {
        type: String,
        required: [true, 'Your name is required'],
        trim: true
    },

    // Contact info (phone or email) of the reporter
    contact: {
        type: String,
        required: [true, 'Contact information is required'],
        trim: true
    },

    // Whether the item has been resolved (returned/claimed)
    resolved: {
        type: Boolean,
        default: false
    },

    // Date when the item was reported (auto-set to now)
    date: {
        type: Date,
        default: Date.now
    }
});

// Create and export the model
// "Item" will create a collection called "items" in MongoDB
module.exports = mongoose.model('Item', itemSchema);
