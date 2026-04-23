// index.js

const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(cors());

// ================= CONFIG =================
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/lostfound";
const JWT_SECRET = process.env.JWT_SECRET || "secretkey";

// ================= DATABASE CONNECT =================
mongoose.connect(MONGO_URI)
.then(() => {
    console.log("✅ MongoDB Connected");

    // Start server ONLY after DB connects
    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
})
.catch(err => {
    console.log("❌ MongoDB Connection Failed");
    console.log(err.message);
});

// ================= SCHEMAS =================

// USER
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String
});
const User = mongoose.model("User", userSchema);

// ITEM
const itemSchema = new mongoose.Schema({
  itemName: String,
  description: String,
  type: String,
  location: String,
  date: Date,
  contactInfo: String,
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
});
const Item = mongoose.model("Item", itemSchema);

// ================= AUTH MIDDLEWARE =================
const auth = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) return res.status(401).json({ msg: "No token provided" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ msg: "Invalid token" });
  }
};

// ================= AUTH ROUTES =================

// REGISTER
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const exist = await User.findOne({ email });
    if (exist) return res.status(400).json({ msg: "Email already exists" });

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({ name, email, password: hashed });

    res.json({ msg: "User registered", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// LOGIN
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid email" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ msg: "Wrong password" });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1d" });

    res.json({ msg: "Login successful", token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= ITEM ROUTES =================

// ADD ITEM
app.post("/api/items", auth, async (req, res) => {
  try {
    const item = await Item.create({
      ...req.body,
      userId: req.user.id
    });

    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET ALL
app.get("/api/items", async (req, res) => {
  try {
    const items = await Item.find();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// SEARCH
app.get("/api/items/search", async (req, res) => {
  try {
    const name = req.query.name || "";

    const items = await Item.find({
      itemName: { $regex: name, $options: "i" }
    });

    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// GET BY ID
app.get("/api/items/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ msg: "Item not found" });

    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE
app.put("/api/items/:id", auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) return res.status(404).json({ msg: "Item not found" });

    if (item.userId.toString() !== req.user.id)
      return res.status(403).json({ msg: "Unauthorized" });

    const updated = await Item.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE
app.delete("/api/items/:id", auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) return res.status(404).json({ msg: "Item not found" });

    if (item.userId.toString() !== req.user.id)
      return res.status(403).json({ msg: "Unauthorized" });

    await Item.findByIdAndDelete(req.params.id);

    res.json({ msg: "Item deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ================= ROOT =================
app.get("/", (req, res) => {
  res.send("Lost & Found API Running");
});