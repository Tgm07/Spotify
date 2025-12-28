import express from "express";
import multer from "multer";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const upload = multer();

app.use(express.json());

// Spotify login
app.get("/login", (req, res) => {
  const scope = "user-top-read";
  const redirectUri = process.env.REDIRECT_URI;

  const url =
    "https://accounts.spotify.com/authorize" +
    "?response_type=token" +
    "&client_id=" + process.env.SPOTIFY_CLIENT_ID +
    "&scope=" + encodeURIComponent(scope) +
    "&redirect_uri=" + encodeURIComponent(redirectUri);

  res.redirect(url);
});

// Spotify callback
app.get("/callback", (req, res) => {
  res.send("Spotify connected. You can close this tab.");
});

// Analyze photo (fake mood for now)
app.post("/analyze", upload.single("image"), (req, res) => {
  const moods = ["happy", "sad", "calm", "energetic", "romantic"];
  const mood = moods[Math.floor(Math.random() * moods.length)];

  res.json({ mood });
});

// Recommend songs
app.get("/recommend", async (req, res) => {
  const { mood, token } = req.query;

  const moodGenre = {
    happy: "pop",
    sad: "acoustic",
    calm: "chill",
    energetic: "dance",
    romantic: "romance"
  };

  try {
    const response = await axios.get(
      "https://api.spotify.com/v1/recommendations",
      {
        headers: {
          Authorization: `Bearer ${token}`
        },
        params: {
          seed_genres: moodGenre[mood] || "pop",
          limit: 5
        }
      }
    );

    res.json(response.data.tracks);
  } catch (err) {
    res.json({ error: "Spotify error" });
  }
});

app.listen(3000, () => {
  console.log("Backend running on port 3000");
});
