const uploadForm = document.getElementById("uploadForm");
const uploadStatus = document.getElementById("uploadStatus");
const songsList = document.getElementById("songsList");
const discoverInput = document.getElementById("discoverInput");
const discoverBtn = document.getElementById("discoverBtn");
const discoverResults = document.getElementById("discoverResults");
const soundcloudUrl = document.getElementById("soundcloudUrl");
const embedBtn = document.getElementById("embedBtn");
const soundcloudEmbed = document.getElementById("soundcloudEmbed");

// Load songs on page load
window.addEventListener("DOMContentLoaded", fetchSongs);

// Upload song
uploadForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const fileInput = document.getElementById("musicFile");
  if (!fileInput.files.length) {
    uploadStatus.textContent = "Please choose an audio file.";
    return;
  }

  const formData = new FormData();
  formData.append("music", fileInput.files[0]);
  formData.append("title", document.getElementById("title").value);
  formData.append("artist", document.getElementById("artist").value);

  uploadStatus.textContent = "Uploading...";

  try {
    const res = await fetch("/upload", {
      method: "POST",
      body: formData
    });

    const data = await res.json();

    if (data.success) {
      uploadStatus.textContent = "✅ Song uploaded successfully!";
      uploadForm.reset();
      fetchSongs();
    } else {
      uploadStatus.textContent = "❌ " + (data.message || "Upload failed");
    }
  } catch (error) {
    uploadStatus.textContent = "❌ Upload error: " + error.message;
  }
});

// Fetch all songs
async function fetchSongs() {
  try {
    const res = await fetch("/songs");
    const songs = await res.json();
    renderSongs(songs);
  } catch (error) {
    songsList.innerHTML = `<p class="empty-state">Failed to load songs: ${error.message}</p>`;
  }
}

// Render songs
function renderSongs(songs) {
  if (!songs.length) {
    songsList.innerHTML = `<p class="empty-state">No songs uploaded yet. Upload your first track above.</p>`;
    return;
  }

  songsList.innerHTML = songs.map(song => `
    <div class="song-card">
      <div class="song-title">${escapeHtml(song.title)}</div>
      <div class="song-artist">by ${escapeHtml(song.artist)}</div>
      <audio controls preload="metadata">
        <source src="${song.url}" />
        Your browser does not support audio playback.
      </audio>
    </div>
  `).join("");
}

// Discover search
discoverBtn.addEventListener("click", handleDiscover);
discoverInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleDiscover();
});

function handleDiscover() {
  const query = discoverInput.value.trim();
  if (!query) {
    discoverResults.innerHTML = `<p class="empty-state">Enter an artist or song name first.</p>`;
    return;
  }

  const encoded = encodeURIComponent(query);

  const soundCloudSearch = `https://soundcloud.com/search?q=${encoded}`;
  const appleMusicSearch = `https://music.apple.com/us/search?term=${encoded}`;
  const youtubeMusicSearch = `https://music.youtube.com/search?q=${encoded}`;

  discoverResults.innerHTML = `
    <p>Search results for <strong>${escapeHtml(query)}</strong>:</p>
    <div class="platform-links">
      <a href="${soundCloudSearch}" target="_blank" rel="noopener noreferrer">Open on SoundCloud</a>
      <a href="${appleMusicSearch}" target="_blank" rel="noopener noreferrer">Open on Apple Music</a>
      <a href="${youtubeMusicSearch}" target="_blank" rel="noopener noreferrer">Open on YouTube Music</a>
    </div>
  `;
}

// SoundCloud embed
embedBtn.addEventListener("click", embedSoundCloud);
soundcloudUrl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") embedSoundCloud();
});

function embedSoundCloud() {
  const url = soundcloudUrl.value.trim();

  if (!url) {
    soundcloudEmbed.innerHTML = `<p class="empty-state">Paste a SoundCloud track URL first.</p>`;
    return;
  }

  if (!url.includes("soundcloud.com")) {
    soundcloudEmbed.innerHTML = `<p class="empty-state">Please enter a valid SoundCloud URL.</p>`;
    return;
  }

  const embedUrl = `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23ff6b00&auto_play=false&hide_related=false&show_comments=true&show_user=true&show_reposts=false&show_teaser=true`;

  soundcloudEmbed.innerHTML = `
    <iframe
      width="100%"
      height="166"
      scrolling="no"
      frameborder="no"
      allow="autoplay"
      src="${embedUrl}">
    </iframe>
  `;
}

// Escape HTML to avoid injection
function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
