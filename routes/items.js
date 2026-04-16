/**
 * ============================================================
 * Item Routes — API Endpoints for Lost & Found Items
 * ============================================================
 * POST   /api/items            → Add a new item
 * GET    /api/items            → Get all items (newest first)
 * DELETE /api/items/:id        → Delete an item by ID
 * PATCH  /api/items/:id/resolve → Toggle resolved status
 * ============================================================
 */

// Import Express and create a router
const express = require('express');
const router = express.Router();

// Import the Item model
const Item = require('../models/Item');


// ─── GET ALL ITEMS ───────────────────────────────────────────
// Fetches all items from the database, sorted by newest first
router.get('/', async (req, res) => {
    try {
        // Find all items, sort by date (newest first)
        const items = await Item.find().sort({ date: -1 });

        // Send back the items as JSON
        res.json(items);
    } catch (error) {
        console.error('Error fetching items:', error.message);
        res.status(500).json({ message: 'Server error. Could not fetch items.' });
    }
});


// ─── ADD A NEW ITEM ──────────────────────────────────────────
// Creates a new lost/found item in the database
router.post('/', async (req, res) => {
    try {
        // Get data from the request body
        const { title, description, location, type, userName, contact } = req.body;

        // Create a new item using the model
        const newItem = new Item({
            title,
            description,
            location,
            type,
            userName,
            contact
        });

        // Save to the database
        const savedItem = await newItem.save();

        // Send back the saved item with status 201 (Created)
        res.status(201).json(savedItem);
    } catch (error) {
        console.error('Error adding item:', error.message);

        // If it's a validation error, send a helpful message
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ message: messages.join(', ') });
        }

        res.status(500).json({ message: 'Server error. Could not add item.' });
    }
});


// ─── DELETE AN ITEM ──────────────────────────────────────────
// Removes an item from the database by its ID
router.delete('/:id', async (req, res) => {
    try {
        // Find and delete the item by ID
        const deletedItem = await Item.findByIdAndDelete(req.params.id);

        // If no item found, send 404
        if (!deletedItem) {
            return res.status(404).json({ message: 'Item not found.' });
        }

        // Send success response
        res.json({ message: 'Item deleted successfully.', item: deletedItem });
    } catch (error) {
        console.error('Error deleting item:', error.message);
        res.status(500).json({ message: 'Server error. Could not delete item.' });
    }
});


// ─── TOGGLE RESOLVED STATUS ─────────────────────────────────
// Marks an item as resolved or unresolved
router.patch('/:id/resolve', async (req, res) => {
    try {
        // Find the item first
        const item = await Item.findById(req.params.id);

        // If no item found, send 404
        if (!item) {
            return res.status(404).json({ message: 'Item not found.' });
        }

        // Toggle the resolved status
        item.resolved = !item.resolved;

        // Save the updated item
        const updatedItem = await item.save();

        // Send back the updated item
        res.json(updatedItem);
    } catch (error) {
        console.error('Error updating item:', error.message);
        res.status(500).json({ message: 'Server error. Could not update item.' });
    }
});


// Export the router
module.exports = router;
