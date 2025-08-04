// DOM Elements
const audio = new Audio(); // Create a new Audio object
const coverArt = document.getElementById('cover-art');
const songTitle = document.getElementById('song-title');
const artistName = document.getElementById('artist-name');
const progressBar = document.getElementById('progress-bar');
const currentTimeSpan = document.getElementById('current-time');
const durationSpan = document.getElementById('duration');
const prevBtn = document.getElementById('prev-btn');
const playPauseBtn = document.getElementById('play-pause-btn');
const nextBtn = document.getElementById('next-btn');
const playIcon = document.getElementById('play-icon');
const pauseIcon = document.getElementById('pause-icon');
const volumeBar = document.getElementById('volume-bar');
const muteBtn = document.getElementById('mute-btn');
const volumeHighIcon = document.getElementById('volume-high-icon');
const volumeMuteIcon = document.getElementById('volume-mute-icon');
const playerContainer = document.querySelector('.player-container'); // For album art animation

// Song Data
// IMPORTANT: Place your actual audio files in a 'songs' folder and image files in an 'images' folder.
// For example, 'songs/hindi_song.mp3' and 'images/hindi_cover.jpg'
const songs = [
    {
        title: 'Pal Pal Dil Ke Paas',
        artist: 'Kishore Kumar (Placeholder)',
        cover: 'images/cover.jpg', // Replace with your Hindi song cover
        src: 'songs/hindi_song.mp3' // Replace with your Hindi song audio file
    },
    // Add more songs if needed for a playlist
    // {
    //     title: 'Another Hindi Song',
    //     artist: 'Another Artist',
    //     cover: 'images/another_cover.jpg',
    //     src: 'songs/another_song.mp3'
    // }
];

let songIndex = 0;
let isPlaying = false;
let currentVolume = 1; // Store current volume to restore after mute

// --- Functions ---

// Load a song by index
function loadSong(index) {
    if (index >= 0 && index < songs.length) {
        const song = songs[index];
        audio.src = song.src;
        coverArt.src = song.cover;
        songTitle.textContent = song.title;
        artistName.textContent = song.artist;
        progressBar.value = 0; // Reset progress bar
        currentTimeSpan.textContent = '0:00'; // Reset current time
        durationSpan.textContent = '0:00'; // Reset duration until metadata loaded
        playerContainer.classList.remove('playing'); // Remove playing class for animation reset

        // Attempt to load metadata to get duration
        audio.addEventListener('loadedmetadata', () => {
            durationSpan.textContent = formatTime(audio.duration);
            progressBar.max = audio.duration; // Set max value for progress bar
        }, { once: true }); // Use { once: true } to remove the event listener after it runs
    } else {
        console.error('Song index out of bounds:', index);
        // Display an error message to the user if desired
        songTitle.textContent = 'Error Loading Song';
        artistName.textContent = 'N/A';
        coverArt.src = 'images/error_cover.jpg'; // Placeholder error image
    }
}

// Play song
function playSong() {
    isPlaying = true;
    playPauseBtn.setAttribute('aria-label', 'Pause');
    playIcon.classList.add('hidden');
    pauseIcon.classList.remove('hidden');
    audio.play().catch(error => {
        console.error("Playback failed:", error);
        // Inform user about autoplay policy if it's the issue
        alert("Music playback requires user interaction. Please click the play button again.");
        pauseSong(); // Revert to paused state
    });
    playerContainer.classList.add('playing'); // Add class for animation
}

// Pause song
function pauseSong() {
    isPlaying = false;
    playPauseBtn.setAttribute('aria-label', 'Play');
    playIcon.classList.remove('hidden');
    pauseIcon.classList.add('hidden');
    audio.pause();
    playerContainer.classList.remove('playing'); // Remove class to stop animation
}

// Toggle Play/Pause
function togglePlayPause() {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
}

// Previous Song
function prevSong() {
    songIndex = (songIndex - 1 + songs.length) % songs.length;
    loadSong(songIndex);
    playSong();
}

// Next Song
function nextSong() {
    songIndex = (songIndex + 1) % songs.length;
    loadSong(songIndex);
    playSong();
}

// Update progress bar and time display
function updateProgress() {
    progressBar.value = audio.currentTime;
    currentTimeSpan.textContent = formatTime(audio.currentTime);
}

// Seek song to a new time
function setProgress() {
    audio.currentTime = progressBar.value;
}

// Format time (e.g., 120 seconds to 2:00)
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
}

// Set volume
function setVolume() {
    audio.volume = volumeBar.value / 100;
    currentVolume = audio.volume; // Update currentVolume
    updateVolumeIcon();
}

// Toggle Mute
function toggleMute() {
    if (audio.muted) {
        audio.muted = false;
        audio.volume = currentVolume; // Restore previous volume
        volumeBar.value = currentVolume * 100;
    } else {
        audio.muted = true;
        audio.volume = 0; // Mute
        volumeBar.value = 0;
    }
    updateVolumeIcon();
}

// Update volume icon based on mute state or volume level
function updateVolumeIcon() {
    if (audio.muted || audio.volume === 0) {
        volumeHighIcon.classList.add('hidden');
        volumeMuteIcon.classList.remove('hidden');
        muteBtn.setAttribute('aria-label', 'Unmute');
    } else {
        volumeHighIcon.classList.remove('hidden');
        volumeMuteIcon.classList.add('hidden');
        muteBtn.setAttribute('aria-label', 'Mute');
    }
}

// --- Event Listeners ---

playPauseBtn.addEventListener('click', togglePlayPause);
prevBtn.addEventListener('click', prevSong);
nextBtn.addEventListener('click', nextSong);

audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('ended', nextSong); // Play next song when current ends

progressBar.addEventListener('input', setProgress); // Use 'input' for real-time update while dragging

volumeBar.addEventListener('input', setVolume);
muteBtn.addEventListener('click', toggleMute);

// Initialize the player
document.addEventListener('DOMContentLoaded', () => {
    loadSong(songIndex);
    audio.volume = volumeBar.value / 100; // Set initial volume based on slider
    currentVolume = audio.volume; // Initialize currentVolume
    updateVolumeIcon(); // Set initial volume icon
    document.getElementById('current-year').textContent = new Date().getFullYear();
});

// Basic keyboard controls (optional)
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault(); // Prevent scrolling
        togglePlayPause();
    } else if (e.code === 'ArrowRight') {
        audio.currentTime += 5; // Skip forward 5 seconds
    } else if (e.code === 'ArrowLeft') {
        audio.currentTime -= 5; // Skip backward 5 seconds
    } else if (e.code === 'ArrowUp') {
        // Increase volume by 0.1, max 1
        audio.volume = Math.min(1, audio.volume + 0.1);
        volumeBar.value = audio.volume * 100;
        currentVolume = audio.volume;
        updateVolumeIcon();
    } else if (e.code === 'ArrowDown') {
        // Decrease volume by 0.1, min 0
        audio.volume = Math.max(0, audio.volume - 0.1);
        volumeBar.value = audio.volume * 100;
        currentVolume = audio.volume;
        updateVolumeIcon();
    }
});