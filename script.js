const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
const numParticles = 3000;
const flowFieldScale = 0.005; // Zoom of the noise
const particleSpeed = 2;
let mouseX = 0, mouseY = 0;
let isMouseMoving = false;
let mouseTimer;

// Van Gogh's Starry Night Palette
const palette = [
    '#1a1f39', // Deep Blue
    '#2b3a67', // Medium Blue
    '#496a81', // Light Blue/Green
    '#6699cc', // Sky Blue
    '#ffcc33', // Star Yellow
    '#ffff99', // Moon White
    '#ff9933'  // Orange/Gold Highlight
];

// Simple pseudo-random noise function (since we can't import libraries easily)
// Based on value noise or simple sin/cos interference
function getNoise(x, y) {
    return Math.sin(x * flowFieldScale) + Math.cos(y * flowFieldScale) + 
           Math.sin((x + y) * flowFieldScale * 0.5);
}

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = 0;
        this.vy = 0;
        this.size = Math.random() * 2 + 1; // Stroke width
        this.color = palette[Math.floor(Math.random() * palette.length)];
        this.life = Math.random() * 100 + 50; // How long before respawn
    }

    update() {
        // Base flow from noise
        const angle = getNoise(this.x, this.y) * Math.PI * 2;
        this.vx += Math.cos(angle) * 0.1;
        this.vy += Math.sin(angle) * 0.1;

        // Mouse interaction (repel/swirl)
        if (isMouseMoving) {
            const dx = this.x - mouseX;
            const dy = this.y - mouseY;
            const dist = Math.sqrt(dx*dx + dy*dy);
            
            if (dist < 200) {
                const force = (200 - dist) / 200;
                // Swirl effect
                this.vx += dy * force * 0.05;
                this.vy -= dx * force * 0.05;
                // Push effect
                this.vx += (dx / dist) * force * 2;
                this.vy += (dy / dist) * force * 2;
            }
        }

        // Friction
        this.vx *= 0.95;
        this.vy *= 0.95;

        // Move
        this.x += this.vx * particleSpeed;
        this.y += this.vy * particleSpeed;

        // Wrap around screen
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;

        // Respawn occasionally to keep it fresh
        this.life--;
        if (this.life <= 0) this.reset();
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
    }
}

function init() {
    resize();
    particles = [];
    for (let i = 0; i < numParticles; i++) {
        particles.push(new Particle());
    }
    animate();
}

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
}

function animate() {
    // Trail effect: clear with transparency
    ctx.fillStyle = 'rgba(12, 20, 69, 0.1)'; 
    ctx.fillRect(0, 0, width, height);

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    requestAnimationFrame(animate);
}

// Event Listeners
window.addEventListener('resize', resize);
window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    isMouseMoving = true;
    
    clearTimeout(mouseTimer);
    mouseTimer = setTimeout(() => {
        isMouseMoving = false;
    }, 100);
});

// Touch support
window.addEventListener('touchmove', (e) => {
    e.preventDefault();
    mouseX = e.touches[0].clientX;
    mouseY = e.touches[0].clientY;
    isMouseMoving = true;
    
    clearTimeout(mouseTimer);
    mouseTimer = setTimeout(() => {
        isMouseMoving = false;
    }, 100);
}, { passive: false });

init();