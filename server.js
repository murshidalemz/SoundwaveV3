const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, "public", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const safeName = Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
    cb(null, safeName);
  }
});

const upload = multer({
  storage,
  fileFilter: function (req, file, cb) {
    const allowed = [".mp3", ".wav", ".ogg", ".m4a"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only audio files are allowed (.mp3, .wav, .ogg, .m4a)"));
    }
  }
});

// In-memory song list for demo
let songs = [];

// Seed demo tracks if uploads folder already has files
function seedExistingUploads() {
  const files = fs.readdirSync(uploadDir);
  files.forEach((file) => {
    const ext = path.extname(file).toLowerCase();
    if ([".mp3", ".wav", ".ogg", ".m4a"].includes(ext)) {
      const exists = songs.find((s) => s.fileName === file);
      if (!exists) {
        songs.push({
          id: Date.now() + Math.random(),
          title: file.replace(/\.[^/.]+$/, "").replace(/_/g, " "),
          artist: "Unknown Artist",
          fileName: file,
          url: `/uploads/${file}`,
          uploadedAt: new Date().toISOString()
        });
      }
    }
  });
}
seedExistingUploads();

// Upload endpoint
app.post("/upload", upload.single("music"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const title = (req.body.title || req.file.originalname.replace(/\.[^/.]+$/, "")).trim();
    const artist = (req.body.artist || "Unknown Artist").trim();

    const newSong = {
      id: Date.now(),
      title,
      artist,
      fileName: req.file.filename,
      url: `/uploads/${req.file.filename}`,
      uploadedAt: new Date().toISOString()
    };

    songs.unshift(newSong);

    res.json({
      success: true,
      message: "Song uploaded successfully",
      song: newSong
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Upload failed", error: error.message });
  }
});

// Get all songs
app.get("/songs", (req, res) => {
  res.json(songs);
});

// Home
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Error handler
app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message || "Something went wrong"
    });
  }
  next();
});

app.listen(PORT, () => {
  console.log(`SoundWave server running at http://localhost:${PORT}`);
});
