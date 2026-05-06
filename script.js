const loader = document.querySelector('.page-loader');
const musicToggle = document.querySelector('.music-toggle');
const musicLabel = document.querySelector('.music-label');
const revealItems = document.querySelectorAll('.reveal');
const countdown = document.querySelector('.countdown');
const wishForm = document.querySelector('.wish-form');
const wishList = document.querySelector('.wish-list');
const rsvpForm = document.querySelector('.rsvp-form');
const rsvpMessage = document.querySelector('#rsvpMessage');
const copyButton = document.querySelector('.copy-btn');

let audioContext;
let masterGain;
let musicTimer;
let isPlaying = false;

window.addEventListener('load', () => {
  document.body.classList.add('loaded');
  setTimeout(() => loader?.remove(), 900);
  startMusic(true);
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.18 });

revealItems.forEach((item) => revealObserver.observe(item));

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    startMusic(true);
  });
});

function createAudioGraph() {
  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.055;
  masterGain.connect(audioContext.destination);
}

function playNote(frequency, startTime, duration, type = 'sine') {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(0.55, startTime + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  oscillator.connect(gain);
  gain.connect(masterGain);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.05);
}

function scheduleAmbientLoop() {
  const notes = [392, 493.88, 587.33, 659.25, 739.99, 587.33, 493.88, 440];
  let step = 0;

  musicTimer = window.setInterval(() => {
    if (!audioContext || !isPlaying) return;
    const now = audioContext.currentTime;
    playNote(notes[step % notes.length], now, 2.8);
    playNote(notes[(step + 2) % notes.length] / 2, now + 0.05, 3.2, 'triangle');
    step += 1;
  }, 1150);
}

async function startMusic(silentFail = false) {
  try {
    if (!audioContext) createAudioGraph();
    await audioContext.resume();
    if (!isPlaying) {
      isPlaying = true;
      scheduleAmbientLoop();
      playNote(493.88, audioContext.currentTime, 2.5);
    }
    updateMusicButton();
  } catch (error) {
    if (!silentFail) console.warn('Musik belum dapat diputar otomatis.', error);
    updateMusicButton();
  }
}

function pauseMusic() {
  if (!audioContext) return;
  isPlaying = false;
  window.clearInterval(musicTimer);
  audioContext.suspend();
  updateMusicButton();
}

function updateMusicButton() {
  musicToggle.classList.toggle('playing', isPlaying);
  musicLabel.textContent = isPlaying ? 'Pause' : 'Play';
}

musicToggle.addEventListener('click', () => {
  if (isPlaying) pauseMusic();
  else startMusic();
});

function updateCountdown() {
  const eventTime = new Date(countdown.dataset.weddingDate).getTime();
  const distance = eventTime - Date.now();
  const safeDistance = Math.max(distance, 0);

  const days = Math.floor(safeDistance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((safeDistance / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((safeDistance / (1000 * 60)) % 60);
  const seconds = Math.floor((safeDistance / 1000) % 60);

  document.querySelector('#days').textContent = String(days).padStart(2, '0');
  document.querySelector('#hours').textContent = String(hours).padStart(2, '0');
  document.querySelector('#minutes').textContent = String(minutes).padStart(2, '0');
  document.querySelector('#seconds').textContent = String(seconds).padStart(2, '0');
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

wishForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(wishForm);
  const name = formData.get('guestName').toString().trim();
  const wish = formData.get('guestWish').toString().trim();

  if (!name || !wish) return;

  const item = document.createElement('article');
  item.className = 'wish-item glass';
  item.innerHTML = `<strong>${escapeHTML(name)}</strong><p>${escapeHTML(wish)}</p>`;
  wishList.prepend(item);
  wishForm.reset();
});

rsvpForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(rsvpForm);
  const name = formData.get('name').toString().trim();
  const attendance = formData.get('attendance');
  const guests = formData.get('guests');

  if (!name || !attendance) return;

  rsvpMessage.textContent = `Terima kasih, ${name}. Konfirmasi Anda: ${attendance} untuk ${guests} tamu.`;
  rsvpForm.reset();
});

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copyButton.dataset.copy);
    copyButton.textContent = 'Berhasil Disalin';
  } catch {
    copyButton.textContent = 'Nomor: 123456789012';
  }
  setTimeout(() => { copyButton.textContent = 'Salin Nomor'; }, 2200);
});

function escapeHTML(value) {
  return value.replace(/[&<>'"]/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[char]));
}
