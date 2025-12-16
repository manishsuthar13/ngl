require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB error:', err));

const messageSchema = new mongoose.Schema({
    instagramUsername: String,
    message: String,
    timestamp: { type: Date, default: Date.now }
});

const Message = mongoose.model('Message', messageSchema);

app.post('/send-message', async (req, res) => {
    try {
        const { instagramUsername, message } = req.body;

        if (!instagramUsername || !message) {
            return res.status(400).json({ error: 'Message and username required' });
        }

        const newMessage = new Message({ instagramUsername, message });
        await newMessage.save();

        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.get('/admin/messages', async (req, res) => {
    const adminKey = req.headers['x-admin-password'];

    if (adminKey !== process.env.ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    const messages = await Message.find().sort({ timestamp: -1 });
    res.json(messages);
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
