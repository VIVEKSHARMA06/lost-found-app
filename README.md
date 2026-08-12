# 🔍 Lost & Found Portal

A community-driven web application to report and recover lost items. Built with **Node.js**, **Express**, **MongoDB**, and **Vanilla JavaScript**.

> **No login required** — anyone can add, view, and manage items!

---

## 📁 Folder Structure

```
Lost and Found Project/
├── server.js              # Express server (entry point)
├── package.json           # Dependencies & scripts
├── .env                   # MongoDB connection (you fill this in)
├── .gitignore             # Ignores node_modules & .env
├── README.md              # This file
├── models/
│   └── Item.js            # Mongoose schema for items
├── routes/
│   └── items.js           # API routes (GET, POST, DELETE, PATCH)
└── public/                # Frontend files (served by Express)
    ├── index.html         # Main HTML page
    ├── css/
    │   └── style.css      # All styles (dark/light mode)
    └── js/
        └── app.js         # Frontend logic (fetch API)
```

---

## 🚀 Setup Guide

### Step 1: Install Node.js

Make sure you have **Node.js** installed. Download it from [nodejs.org](https://nodejs.org/).

### Step 2: Install Dependencies

Open a terminal in the project folder and run:

```bash
npm install
```

This will install: `express`, `mongoose`, `dotenv`, `cors`, `nodemon`

### Step 3: Set Up MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free account
2. Create a new **Cluster** (free tier is fine)
3. Create a **Database User** (remember the username & password)
4. Go to **Network Access** → Add your IP address (or allow access from anywhere: `0.0.0.0/0`)
5. Go to **Database** → Click **Connect** → Choose **Connect your application**
6. Copy the connection string (it looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)

### Step 4: Configure .env File

Open the `.env` file and replace the placeholder with your MongoDB connection string:

```
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/lostfound?retryWrites=true&w=majority
PORT=3000
```

### Step 5: Run the Server

```bash
npm run dev
```

You should see:

```
✅ Connected to MongoDB Atlas successfully!
🚀 Server is running on http://localhost:3000
```

### Step 6: Open the App

Open your browser and go to: **http://localhost:3000**

---

## 📡 API Endpoints

| Method   | Endpoint                | Description              |
| -------- | ----------------------- | ------------------------ |
| `GET`    | `/api/items`            | Fetch all items          |
| `POST`   | `/api/items`            | Add a new item           |
| `DELETE` | `/api/items/:id`        | Delete an item by ID     |
| `PATCH`  | `/api/items/:id/resolve`| Toggle resolved status   |

---

## ✨ Features

- ✅ Report lost or found items
- ✅ View all items (shared across all users)
- ✅ Search items by title, description, location, or reporter name
- ✅ Filter by category: All, Lost, Found, Resolved
- ✅ Mark items as resolved/unresolved
- ✅ Delete items
- ✅ Dark/Light mode toggle
- ✅ Responsive design (works on mobile)
- ✅ Beautiful modern UI with animations

---

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB Atlas
- **Frontend:** HTML, CSS, Vanilla JavaScript
- **Design:** Inter font, CSS custom properties, dark mode

---

## ⚠️ Current Limitations

- No authentication or user accounts
- All users share the same item database
- Users can manage any reported item
- Search and filtering are handled on the client side

---

## 📝 License

This is a college project. Feel free to use and modify!
