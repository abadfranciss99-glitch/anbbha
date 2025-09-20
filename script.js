/* script.js - slideshow, floating hearts/confetti, elapsed time counter, small interactivity */
'use strict';

/* ====== Configuration (edit these) ====== */
const slideAutoPlayInterval = 3000; // ms

/* ====== Mobile nav toggle ====== */
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
menuToggle?.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  navLinks.style.display = expanded ? 'none' : 'flex';
});

/* ====== Simple slideshow ====== */
const slidesContainer = document.getElementById('slides');
const slides = Array.from(document.querySelectorAll('.slide'));
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const thumbsContainer = document.getElementById('thumbs');

let currentIndex = 0;
let autoplayTimer = null;

function showSlide(index) {
  if (!slidesContainer || slides.length === 0) return;
  index = (index + slides.length) % slides.length;
  currentIndex = index;
  const width = slidesContainer.clientWidth;
  slidesContainer.style.transform = `translateX(-${index * width}px)`;
  slides.forEach((s, i) => s.classList.toggle('active', i === index));
  const thumbs = thumbsContainer ? thumbsContainer.querySelectorAll('img') : [];
  thumbs.forEach((t, i) => t.classList.toggle('active', i === index));
}

function nextSlide(){ showSlide(currentIndex + 1); }
function prevSlide(){ showSlide(currentIndex - 1); }

nextBtn?.addEventListener('click', () => { nextSlide(); resetAutoplay(); });
prevBtn?.addEventListener('click', () => { prevSlide(); resetAutoplay(); });

window.addEventListener('resize', () => showSlide(currentIndex));

// create thumbnails (only if thumbsContainer exists)
if (thumbsContainer) {
  slides.forEach((img, i) => {
    const thumb = document.createElement('img');
    thumb.src = img.src;
    thumb.alt = img.alt || `Photo ${i+1}`;
    thumb.addEventListener('click', () => { showSlide(i); resetAutoplay(); });
    thumbsContainer.appendChild(thumb);
  });
}

function startAutoplay(){
  stopAutoplay();
  autoplayTimer = setInterval(nextSlide, slideAutoPlayInterval);
}
function stopAutoplay(){ if(autoplayTimer) clearInterval(autoplayTimer); autoplayTimer = null; }
function resetAutoplay(){ stopAutoplay(); startAutoplay(); }

showSlide(0);
startAutoplay();

/* ====== Elapsed time counter (from March 10, 2024) ====== */
function pad(n){ return String(n).padStart(2,'0'); }

function updateElapsed(){
  const startDate = new Date('2024-03-10T00:00:00');
  const now = new Date();
  const diff = now - startDate; // elapsed ms
  if (isNaN(diff)) {
    console.error('Invalid startDate in updateElapsed');
    return;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / (60 * 60 * 24));
  const hours = Math.floor((totalSeconds % (60 * 60 * 24)) / (60 * 60));
  const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);
  const seconds = totalSeconds % 60;

  // Update individual numeric boxes if they exist:
  const elDays = document.getElementById('days');
  const elHours = document.getElementById('hours');
  const elMinutes = document.getElementById('minutes');
  const elSeconds = document.getElementById('seconds');

  if (elDays) elDays.textContent = pad(days);
  if (elHours) elHours.textContent = pad(hours);
  if (elMinutes) elMinutes.textContent = pad(minutes);
  if (elSeconds) elSeconds.textContent = pad(seconds);

  // Optional: update a single romantic sentence element if present
  const elRomantic = document.getElementById('elapsed'); // optional element
  if (elRomantic) {
    elRomantic.textContent = `We’ve been together for ${days} Days, ${pad(hours)} Hours, ${pad(minutes)} Minutes, ${pad(seconds)} Seconds 💕`;
  }
}

setInterval(updateElapsed, 1000);
updateElapsed();

/* ====== Floating hearts (CSS-driven) ====== */
const floatings = document.getElementById('floatings');

function createHeart() {
  if (!floatings) return;
  const heart = document.createElement('div');
  heart.className = 'heart';
  const size = 12 + Math.random()*22;
  heart.style.width = `${size}px`;
  heart.style.height = `${size}px`;
  heart.style.left = `${Math.random()*100}%`;
  heart.style.opacity = (0.6 + Math.random()*0.4).toString();
  const dur = 4 + Math.random()*6;
  heart.style.animationDuration = `${dur}s`;
  floatings.appendChild(heart);
  setTimeout(()=>heart.remove(), (dur+0.5)*1000);
}

setInterval(()=> {
  createHeart();
  if(Math.random() > 0.6) createHeart();
}, 700);

const heartStyle = document.createElement('style');
heartStyle.textContent = `
  .heart{
    position:absolute;
    transform:translateY(0) rotate(10deg);
    background:linear-gradient(180deg, var(--accent), var(--accent-2));
    clip-path: polygon(50% 25%, 61% 14%, 75% 10%, 85% 18%, 86% 31%, 86% 44%, 71% 61%, 50% 80%, 29% 61%, 14% 44%, 14% 31%, 15% 18%, 25% 10%, 39% 14%);
    filter:drop-shadow(0 6px 14px rgba(255,120,150,0.12));
    animation-name: floatUp;
    animation-timing-function: linear;
    animation-iteration-count: 1;
    will-change: transform, opacity;
  }
  @keyframes floatUp{
    0% { transform: translateY(0) scale(0.98); opacity:1; }
    40% { transform: translateY(-35vh) rotate(-6deg) scale(1.02); }
    100% { transform: translateY(-80vh) rotate(10deg) scale(1); opacity:0; }
  }`;
document.head.appendChild(heartStyle);

/* ====== Simple confetti (canvas) ====== */
const confettiCanvas = document.getElementById('confettiCanvas');
const ctx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
let confettiPieces = [];
function resizeCanvas(){
  if (!confettiCanvas) return;
  confettiCanvas.width = innerWidth;
  confettiCanvas.height = innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function random(min,max){ return Math.random()*(max-min)+min; }
function createConfettiPiece(){
  if (!confettiCanvas) return null;
  return {
    x: random(0, confettiCanvas.width),
    y: -10,
    w: random(6, 12),
    h: random(8, 20),
    vx: random(-1.5, 1.5),
    vy: random(1, 3.5),
    rot: random(0, 2*Math.PI),
    vr: random(-0.08, 0.08),
    color: `hsl(${Math.floor(random(0,360))}deg 85% 65%)`,
    life: 0,
    ttl: random(120, 240)
  };
}

function updateConfetti(){
  if (!ctx) return;
  ctx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);
  confettiPieces.forEach((p, i)=>{
    p.x += p.vx;
    p.y += p.vy;
    p.vy *= 1.01;
    p.rot += p.vr;
    p.life++;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
    ctx.restore();
    if(p.life > p.ttl || p.y > confettiCanvas.height + 40) confettiPieces.splice(i,1);
  });
  if(confettiPieces.length) requestAnimationFrame(updateConfetti);
}

function launchConfetti(amount = 80){
  if (!confettiCanvas) return;
  for(let i=0;i<amount;i++){
    const piece = createConfettiPiece();
    if (piece) confettiPieces.push(piece);
  }
  if(confettiPieces.length) requestAnimationFrame(updateConfetti);
}

document.addEventListener('visibilitychange', () => {
  if(document.visibilityState === 'visible'){
    launchConfetti(18);
  }
});
launchConfetti(28);

/* ====== Accessibility: reduce motion preference ====== */
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(prefersReduced){
  document.querySelectorAll('*').forEach(el => {
    el.style.animationDuration = '0.001s';
    el.style.transitionDuration = '0.001s';
  });
  stopAutoplay();
}

/* ====== Smooth anchor scrolling ====== */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if(href.length > 1){
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) target.scrollIntoView({behavior:'smooth',block:'start'});
    }
  });
});
