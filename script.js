const songs = [
    {
      title: "残酷な天使のテーゼ",
      artist: "高橋洋子",
      cover: "https://upload.wikimedia.org/wikipedia/en/9/9e/Zankoku_na_Tenshi_no_Teeze.jpg",
      url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
    },
    {
      title: "Lemon",
      artist: "米津玄師",
      cover: "https://upload.wikimedia.org/wikipedia/en/7/7a/Yonezu_Kenshi_-_Lemon.png",
      url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
    },
    {
      title: "Pretender",
      artist: "Official髭男dism",
      cover: "https://upload.wikimedia.org/wikipedia/en/8/84/Official_HIGE_DANDism_-_Pretender.png",
      url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
    },
    {
      title: "Blue Bird",
      artist: "いきものがかり",
      cover: "https://upload.wikimedia.org/wikipedia/en/4/47/Ikimono_Gakari_-_Blue_Bird.png",
      url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
    }
  ];
  
  let currentSongIndex = null;
  let isPlaying = false;
  let favorites = [];
  let playlists = [];
  let recent = [];
  let queue = [];
  let shuffle = false;
  let repeatMode = "none"; // none, one, all
  
  const audioPlayer = document.getElementById("audioPlayer");
  const currentSongInfo = document.getElementById("currentSongInfo");
  const playBtn = document.getElementById("playBtn").querySelector("i");
  const shuffleBtn = document.getElementById("shuffleBtn");
  const repeatBtn = document.getElementById("repeatBtn");
  const progressBar = document.getElementById("progressBar");
  const currentTimeEl = document.getElementById("currentTime");
  const totalTimeEl = document.getElementById("totalTime");
  
  // === Load Songs with Hover Play Button ===
  function loadSongs() {
    const container = document.getElementById("songs");
    container.innerHTML = "";
    songs.forEach((song, i) => {
      const card = document.createElement("div");
      card.className = "song-card";
      card.innerHTML = `
        <img src="${song.cover}" alt="${song.title}">
        <h3>${song.title}</h3>
        <p>${song.artist}</p>
        <button class="play-btn" onclick="playSong(${i})"><i class="fa fa-play"></i></button>
        <div class="actions">
          <button onclick="toggleFavorite(${i})"><i class="fa fa-heart"></i></button>
          <button onclick="addSongToPlaylist(${i})"><i class="fa fa-plus"></i></button>
          <button onclick="addToQueue(${i})"><i class="fa fa-bars"></i></button>
        </div>
      `;
      container.appendChild(card);
    });
  }
  
  // === Player Controls ===
  function playSong(index) {
    currentSongIndex = index;
    audioPlayer.src = songs[index].url;
    audioPlayer.play();
    isPlaying = true;
    playBtn.className = "fa fa-pause";
    currentSongInfo.innerText = `${songs[index].title} - ${songs[index].artist}`;
    addToRecent(songs[index]);
    if (!queue.includes(index)) queue.push(index);
    renderQueue();
  }
  
  function togglePlay() {
    if (isPlaying) {
      audioPlayer.pause();
      isPlaying = false;
      playBtn.className = "fa fa-play";
    } else {
      audioPlayer.play();
      isPlaying = true;
      playBtn.className = "fa fa-pause";
    }
  }
  
  function prevSong() {
    if (currentSongIndex > 0) playSong(currentSongIndex - 1);
  }
  
  function nextSong() {
    if (repeatMode === "one") {
      playSong(currentSongIndex);
      return;
    }
    if (shuffle) {
      const randomIndex = Math.floor(Math.random() * songs.length);
      playSong(randomIndex);
      return;
    }
    if (queue.length > 0) {
      queue.shift(); // remove current
      if (queue.length > 0) {
        playSong(queue[0]);
      } else if (repeatMode === "all") {
        playSong(0);
      }
    }
  }
  
  // === Shuffle & Repeat ===
  function toggleShuffle() {
    shuffle = !shuffle;
    shuffleBtn.style.color = shuffle ? "#1db954" : "white";
  }
  
  function toggleRepeat() {
    if (repeatMode === "none") {
      repeatMode = "one";
      repeatBtn.style.color = "#1db954";
      repeatBtn.innerHTML = '<i class="fa fa-repeat-1"></i>';
    } else if (repeatMode === "one") {
      repeatMode = "all";
      repeatBtn.innerHTML = '<i class="fa fa-repeat"></i>';
    } else {
      repeatMode = "none";
      repeatBtn.style.color = "white";
    }
  }
  
  // === Queue ===
  function addToQueue(index) {
    queue.push(index);
    renderQueue();
  }
  
  function removeFromQueue(i) {
    queue.splice(i, 1);
    renderQueue();
  }
  
  function renderQueue() {
    const list = document.getElementById("queueList");
    list.innerHTML = queue.map((qi, i) => {
      const song = songs[qi];
      return `
        <li>
          <img src="${song.cover}" alt="${song.title}">
          <div>
            <strong>${song.title}</strong><br>
            <span>${song.artist}</span>
          </div>
          <button onclick="removeFromQueue(${i})">❌</button>
        </li>`;
    }).join("");
  }
  
  // Auto next
  audioPlayer.addEventListener("ended", () => {
    nextSong();
  });
  
  // Progress bar
  audioPlayer.addEventListener("timeupdate", () => {
    if (!isNaN(audioPlayer.duration)) {
      progressBar.max = audioPlayer.duration;
      progressBar.value = audioPlayer.currentTime;
      currentTimeEl.innerText = formatTime(audioPlayer.currentTime);
      totalTimeEl.innerText = formatTime(audioPlayer.duration);
    }
  });
  
  function seekSong(value) {
    audioPlayer.currentTime = value;
  }
  
  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }
  
  // === Favorites ===
  function toggleFavorite(index) {
    const song = songs[index];
    const exists = favorites.find(f => f.title === song.title);
    if (exists) {
      favorites = favorites.filter(f => f.title !== song.title);
    } else {
      favorites.push(song);
    }
    renderFavorites();
  }
  
  function renderFavorites() {
    const list = document.getElementById("favoriteList");
    list.innerHTML = favorites.map(f => `
      <li>
        <img src="${f.cover}" alt="${f.title}">
        <div>
          <strong>${f.title}</strong><br>
          <span>${f.artist}</span>
        </div>
      </li>`).join("");
  }
  
  // === Recently Played ===
  function addToRecent(song) {
    recent = [song, ...recent.filter(s => s.title !== song.title)];
    if (recent.length > 10) recent.pop();
    renderRecent();
  }
  
  function renderRecent() {
    const list = document.getElementById("recentList");
    list.innerHTML = recent.map(r => `
      <li>
        <img src="${r.cover}" alt="${r.title}">
        <div>
          <strong>${r.title}</strong><br>
          <span>${r.artist}</span>
        </div>
      </li>`).join("");
  }
  
  // === Playlists ===
  function createPlaylist() {
    const name = prompt("Enter playlist name:");
    if (name) {
      playlists.push({ name, songs: [] });
      renderPlaylists();
    }
  }
  
  function addSongToPlaylist(index) {
    if (playlists.length === 0) {
      alert("No playlists yet! Create one first.");
      return;
    }
    const choice = prompt("Enter playlist number (1-" + playlists.length + "):");
    const num = parseInt(choice);
    if (num >= 1 && num <= playlists.length) {
      playlists[num - 1].songs.push(songs[index]);
      renderPlaylists();
    }
  }
  
  function renderPlaylists() {
    const container = document.getElementById("playlistContainer");
    container.innerHTML = playlists.map((pl, i) => `
      <div class="playlist">
        <h3>${pl.name}</h3>
        <ul class="list-view">
          ${pl.songs.map(s => `
            <li>
              <img src="${s.cover}" alt="${s.title}">
              <div>
                <strong>${s.title}</strong><br>
                <span>${s.artist}</span>
              </div>
            </li>`).join("")}
        </ul>
      </div>
    `).join("");
  }
  
  // === Navigation ===
  function showSection(id) {
    document.querySelectorAll(".section").forEach(sec => sec.classList.remove("active"));
    document.getElementById(id).classList.add("active");
  }
  
  // === Search ===
  function filterSongs() {
    const query = document.getElementById("search").value.toLowerCase();
    const container = document.getElementById("songs");
    container.innerHTML = "";
    songs.filter(s => s.title.toLowerCase().includes(query) || s.artist.toLowerCase().includes(query))
      .forEach((song, i) => {
        const card = document.createElement("div");
        card.className = "song-card";
        card.innerHTML = `
          <img src="${song.cover}" alt="${song.title}">
          <h3>${song.title}</h3>
          <p>${song.artist}</p>
          <button class="play-btn" onclick="playSong(${i})"><i class="fa fa-play"></i></button>
          <div class="actions">
            <button onclick="toggleFavorite(${i})"><i class="fa fa-heart"></i></button>
            <button onclick="addSongToPlaylist(${i})"><i class="fa fa-plus"></i></button>
            <button onclick="addToQueue(${i})"><i class="fa fa-bars"></i></button>
          </div>
        `;
        container.appendChild(card);
      });
  }
  
  // === Init ===
  loadSongs();
  