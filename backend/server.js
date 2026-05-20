const express    = require("express");
const mongoose   = require("mongoose");
const bcrypt     = require("bcrypt");
const jwt        = require("jsonwebtoken");
const cors       = require("cors");
require("dotenv").config();

const User        = require("./models/User");
const ActivityLog = require("./models/ActivityLog");
const protect     = require("./middleware/authMiddleware");

const app = express();
app.use(cors());
app.use(express.json());

const removeStaleUsernameIndex = async () => {
  try {
    const collection = mongoose.connection.db.collection('users');
    const indexes = await collection.indexes();
    const usernameIndex = indexes.find(idx => idx.name === 'username_1' || (idx.key && idx.key.username === 1));
    if (!usernameIndex) return;

    await collection.dropIndex(usernameIndex.name);
    console.log('Dropped stale username index from users collection');
  } catch (err) {
    if (err.codeName === 'IndexNotFound' || /index not found/i.test(err.message)) return;
    console.log(' Could not remove stale username index:', err.message);
  }
};

// ─── CONNECT TO MONGODB ────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log(" MongoDB connected");
    await removeStaleUsernameIndex();
  })
  .catch(err => {
    const uri = (process.env.MONGO_URI || "").replace(/:\/\/([^:]+):([^@]+)@/,'://$1:***@');
    console.log(" DB error:", err);
    console.log("   MONGO_URI(host/format only):", uri);
  });

// ─── log activity ──────────────────────────────────────
const logActivity = async (userId, action, req) => {
  await ActivityLog.create({
    userId,
    action,
    ipAddress: req.ip,
  });
};

// ─── REGISTER ──────────────────────────────────────────────────
app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password, emojiSequence, username } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Email and password required" });

    if (password.length < 6)
      return res.status(400).json({ message: "Password must be at least 6 characters" });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already registered" });

    const salt            = await bcrypt.genSalt(10);
    const hashedPassword  = await bcrypt.hash(password, salt);
    const hashedEmoji     = await bcrypt.hash(emojiSequence, salt);

    const userData = {
      email,
      password: hashedPassword,
      emojiSequence: hashedEmoji,
    };
    if (username) userData.username = username;

    const user = await User.create(userData);

    await logActivity(user._id, "register", req);

    res.json({ message: "Account created! You can now log in." });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── LOGIN ─────────────────────────────────────────────────────
app.post("/api/auth/login", async (req, res) => {
  try {
      const { email, password, emojiSequence } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      await logActivity(user._id, "failed_login", req);
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const emojiMatch = await bcrypt.compare(emojiSequence, user.emojiSequence);
    if (!emojiMatch) {
      await logActivity(user._id, "failed_login", req);
      return res.status(400).json({ message: "Invalid emoji sequence" });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    await logActivity(user._id, "login", req);

    res.json({ token, message: "Login successful" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GET ACTIVITY LOG FOR LOGGED-IN USER ───────────────────────────────────────
app.get("/api/activity/mine", protect, async (req, res) => {
  try {
    const logs = await ActivityLog
      .find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── START SERVER 
app.listen(process.env.PORT, () =>
  console.log(`Server on http://localhost:${process.env.PORT}`)
);