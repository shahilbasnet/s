// ===== ENVELOPE =====
const envelope = document.getElementById('envelope');
const overlay = document.getElementById('envelope-overlay');

envelope.addEventListener('click', () => {
    envelope.classList.add('opening');
    setTimeout(() => {
        overlay.classList.add('hidden');
        startRoses();
    }, 1400);
});

envelope.addEventListener('touchstart', (e) => {
    e.preventDefault();
    envelope.classList.add('opening');
    setTimeout(() => {
        overlay.classList.add('hidden');
        startRoses();
    }, 1400);
}, { passive: false });

// ===== FALLING ROSES =====
const canvas = document.getElementById('roses-canvas');
const ctx = canvas.getContext('2d');
let roses = [];
let animFrame;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const ROSE_EMOJIS = ['🌹', '🌸', '🌺', '💐', '🍀', '✨', '💖', '🌷'];

class Rose {
    constructor() { this.reset(true); }

    reset(initial = false) {
        this.x = Math.random() * canvas.width;
        this.y = initial ? Math.random() * -canvas.height : -40;
        this.size = 16 + Math.random() * 22;
        this.speed = 1.2 + Math.random() * 2;
        this.wobble = Math.random() * Math.PI * 2;
        this.wobbleSpeed = 0.02 + Math.random() * 0.03;
        this.wobbleAmt = 1.5 + Math.random() * 2.5;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.06;
        this.emoji = ROSE_EMOJIS[Math.floor(Math.random() * ROSE_EMOJIS.length)];
        this.opacity = 0.7 + Math.random() * 0.3;
    }

    update() {
        this.y += this.speed;
        this.wobble += this.wobbleSpeed;
        this.x += Math.sin(this.wobble) * this.wobbleAmt;
        this.rotation += this.rotSpeed;
        if (this.y > canvas.height + 40) this.reset();
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.font = `${this.size}px serif`;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillText(this.emoji, -this.size / 2, this.size / 2);
        ctx.restore();
    }
}

function startRoses() {
    for (let i = 0; i < 38; i++) roses.push(new Rose());
    animate();
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    roses.forEach(r => { r.update(); r.draw(); });
    animFrame = requestAnimationFrame(animate);
}

// ===== DRAGGABLE PAPERS =====
let highestZ = 1;

class Paper {
    constructor(el) {
        this.el = el;
        this.holding = false;
        this.currentX = (Math.random() - 0.5) * Math.min(window.innerWidth * 0.5, 260);
        this.currentY = (Math.random() - 0.5) * Math.min(window.innerHeight * 0.4, 200);
        this.offsetX = 0;
        this.offsetY = 0;
        this.rotation = Math.random() * 24 - 12;
        this.updateTransform();
        this.init();
    }

    updateTransform() {
        this.el.style.transform = `translate(${this.currentX}px, ${this.currentY}px) rotate(${this.rotation}deg)`;
    }

    init() {
        const start = (e) => {
            e.preventDefault();
            this.holding = true;
            this.el.style.zIndex = highestZ++;
            this.el.style.transition = 'box-shadow 0.2s';
            const pt = e.touches ? e.touches[0] : e;
            this.offsetX = pt.clientX - this.currentX;
            this.offsetY = pt.clientY - this.currentY;
        };

        const move = (e) => {
            if (!this.holding) return;
            e.preventDefault();
            const pt = e.touches ? e.touches[0] : e;
            this.currentX = pt.clientX - this.offsetX;
            this.currentY = pt.clientY - this.offsetY;
            this.updateTransform();
        };

        const stop = () => { this.holding = false; };

        this.el.addEventListener('mousedown', start);
        window.addEventListener('mousemove', move);
        window.addEventListener('mouseup', stop);
        this.el.addEventListener('touchstart', start, { passive: false });
        window.addEventListener('touchmove', move, { passive: false });
        window.addEventListener('touchend', stop);
    }
}

document.querySelectorAll('.paper').forEach(el => new Paper(el));