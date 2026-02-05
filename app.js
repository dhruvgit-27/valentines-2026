// ==================== PAGE DETECTION ==================== //
const page = document.body.dataset.page;

// ==================== LANDING PAGE LOGIC ==================== //
if (page === 'landing') {
    initLandingPage();
}

// ==================== YES PAGE LOGIC ==================== //
if (page === 'yes') {
    initYesPage();
}

// ==================== ANGER PAGE LOGIC ==================== //
if (page === 'anger') {
    // Anger page is mostly CSS-driven, no special JS needed
    console.log('Anger page loaded');
}

// ==================== LANDING PAGE FUNCTIONS ==================== //
function initLandingPage() {
    // Sparkle canvas
    createSparkleCanvas();
    
    // Floating hearts
    createFloatingHearts();
    
    // Initial subtle confetti
    setTimeout(() => {
        confetti({
            particleCount: 60,
            spread: 100,
            origin: { y: 0.6 },
            colors: ['#ff69b4', '#ff1493', '#ffc0cb', '#ffb6c1', '#f8b4d9'],
            shapes: ['circle'],
            gravity: 0.6,
            ticks: 250,
            scalar: 0.8
        });
    }, 600);
    
    // Button handlers
    const yesBtn = document.getElementById('yesBtn');
    const noBtn = document.getElementById('noBtn');
    const attemptCounter = document.getElementById('attemptCounter');
    const mainCard = document.getElementById('mainCard'); // lock inside this card
    
    let dodgeAttempts = 0;
    let isDodging = false;
    const MAX_DODGES = 4; // After 4 dodges, allow click on 5th try
    
    // YES button - goes to yes page with celebration
    yesBtn.addEventListener('click', () => {
        // Burst of hearts
        confetti({
            particleCount: 100,
            spread: 120,
            origin: { y: 0.6 },
            colors: ['#ff69b4', '#ff1493', '#ffc0cb'],
            shapes: ['circle'],
            startVelocity: 50,
            ticks: 300
        });
        
        setTimeout(() => {
            window.location.href = 'yes.html';
        }, 300);
    });
    
    // NO button - dodges cursor/touch
    function handleNoDodge(e) {
        if (isDodging) return;
        
        // Don't dodge if already caught (after MAX_DODGES)
        if (dodgeAttempts >= MAX_DODGES) {
            return;
        }
        
        e.preventDefault();
        e.stopPropagation();
        
        dodgeAttempts++;
        
        // Update counter
        if (dodgeAttempts < MAX_DODGES) {
            attemptCounter.textContent = `Nice try! 😏 (Attempt ${dodgeAttempts}/${MAX_DODGES})`;
            
            // Dodge the cursor
            isDodging = true;
            moveNoBtnAway(noBtn, dodgeAttempts);
            
            setTimeout(() => {
                isDodging = false;
            }, 400);
        } else if (dodgeAttempts === MAX_DODGES) {
            attemptCounter.textContent = `Fine, you caught it! 😤 Click now!`;
            // Keep it INSIDE the card; don’t reset to relative/auto (causes layout jumps)
            noBtn.style.position = 'absolute';
            noBtn.style.transform = 'scale(1.1)';
            noBtn.style.transition = 'all 0.3s ease';
            noBtn.style.opacity = '1';
            noBtn.style.visibility = 'visible';
            noBtn.style.zIndex = '1000';

            // Clamp once more inside card to guarantee it's visible and clickable
            clampNoBtnInsideCard(noBtn);
        }
    }
    
    // Desktop: mouseenter (when mouse hovers over button)
    noBtn.addEventListener('mouseenter', handleNoDodge);
    
    // Mobile: touchstart (when finger touches button)
    noBtn.addEventListener('touchstart', handleNoDodge, { passive: false });
    
    // Click handler - only works after MAX_DODGES
    noBtn.addEventListener('click', (e) => {
        if (dodgeAttempts >= MAX_DODGES) {
            e.preventDefault();
            window.location.href = 'no-anger.html';
        }
    });

    // Keep button clamped if card size changes (resize/orientation)
    window.addEventListener('resize', () => {
        if (!noBtn) return;
        if (noBtn.style.position === 'absolute') {
            clampNoBtnInsideCard(noBtn);
        }
    });
    
    function clampNoBtnInsideCard(btn) {
        if (!mainCard) return;

        // Important: card must be position: relative in CSS (you said you'll do CSS)
        // Ensures absolute positioning stays within the card.
        const cardRect = mainCard.getBoundingClientRect();
        const btnRect = btn.getBoundingClientRect();

        // If left/top not set yet, initialize near its current position relative to card
        const currentLeft = btn.style.left ? parseFloat(btn.style.left) : (btnRect.left - cardRect.left);
        const currentTop = btn.style.top ? parseFloat(btn.style.top) : (btnRect.top - cardRect.top);

        const padding = 18;

        const maxX = Math.max(padding, cardRect.width - btnRect.width - padding);
        const maxY = Math.max(padding, cardRect.height - btnRect.height - padding);

        const clampedLeft = Math.max(padding, Math.min(currentLeft, maxX));
        const clampedTop = Math.max(padding, Math.min(currentTop, maxY));

        btn.style.left = clampedLeft + 'px';
        btn.style.top = clampedTop + 'px';
        btn.style.opacity = '1';
        btn.style.visibility = 'visible';
    }
    
    function moveNoBtnAway(btn, attemptNum) {
        if (!mainCard) return;

        // Lock inside the card permanently
        btn.style.position = 'absolute';
        btn.style.zIndex = '1000';
        btn.style.opacity = '1';
        btn.style.visibility = 'visible';

        // Card bounds
        const cardRect = mainCard.getBoundingClientRect();

        // Measure button (real size)
        const btnRect = btn.getBoundingClientRect();
        const btnWidth = btnRect.width;
        const btnHeight = btnRect.height;

        // Safe padding INSIDE the card
        const padding = 18;

        // Allowed movement region inside the card
        const minX = padding;
        const minY = padding;
        const maxX = Math.max(padding, cardRect.width - btnWidth - padding);
        const maxY = Math.max(padding, cardRect.height - btnHeight - padding);

        // If card is too small, just clamp and don't move
        if (maxX <= minX || maxY <= minY) {
            btn.style.left = minX + 'px';
            btn.style.top = minY + 'px';
            return;
        }

        let newX, newY;

        if (attemptNum <= 3) {
            // Anywhere inside card
            newX = minX + Math.random() * (maxX - minX);
            newY = minY + Math.random() * (maxY - minY);
        } else {
            // 4th attempt: closer to center (easier to catch)
            const centerX = cardRect.width / 2;
            const centerY = cardRect.height / 2;
            const range = 80;

            newX = centerX - range + Math.random() * (range * 2);
            newY = centerY - range + Math.random() * (range * 2);
        }

        // Hard clamp inside card
        newX = Math.max(minX, Math.min(newX, maxX));
        newY = Math.max(minY, Math.min(newY, maxY));

        // Apply position (relative to card)
        btn.style.left = newX + 'px';
        btn.style.top = newY + 'px';
        btn.style.transition = 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';

        // Shake effect (kept)
        btn.style.transform = 'scale(0.95) rotate(-8deg)';
        setTimeout(() => {
            btn.style.transform = 'scale(1) rotate(0deg)';
        }, 150);

        // Final clamp after transform (extra safety)
        setTimeout(() => {
            clampNoBtnInsideCard(btn);
        }, 170);
    }
}

// ==================== SPARKLE CANVAS ==================== //
function createSparkleCanvas() {
    const canvas = document.getElementById('sparkleCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const sparkles = [];
    const sparkleCount = 40;
    
    class Sparkle {
        constructor() {
            this.reset();
        }
        
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 3 + 1;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.5 + 0.3;
            this.life = Math.random() * 200 + 100;
            this.age = 0;
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.age++;
            
            if (this.age > this.life || 
                this.x < 0 || this.x > canvas.width || 
                this.y < 0 || this.y > canvas.height) {
                this.reset();
            }
        }
        
        draw() {
            const fadeIn = Math.min(this.age / 20, 1);
            const fadeOut = Math.max(1 - (this.age - this.life + 20) / 20, 0);
            const alpha = this.opacity * fadeIn * fadeOut;
            
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#ffffff';
            ctx.shadowBlur = 8;
            ctx.shadowColor = '#ffffff';
            
            // Draw a star shape
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const angle = (i * 4 * Math.PI) / 5;
                const x = this.x + Math.cos(angle) * this.size;
                const y = this.y + Math.sin(angle) * this.size;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
    }
    
    // Create sparkles
    for (let i = 0; i < sparkleCount; i++) {
        sparkles.push(new Sparkle());
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        sparkles.forEach(sparkle => {
            sparkle.update();
            sparkle.draw();
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
    
    // Handle resize
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// ==================== FLOATING HEARTS ==================== //
function createFloatingHearts() {
    const container = document.querySelector('.hearts-container');
    if (!container) return;
    
    const heartSymbols = ['💖', '💕', '💗', '💓', '✨', '⭐', '💝'];
    
    function createHeart() {
        const heart = document.createElement('div');
        heart.classList.add('floating-heart');
        heart.textContent = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
        heart.style.left = Math.random() * 100 + '%';
        heart.style.animationDuration = (Math.random() * 4 + 6) + 's';
        heart.style.animationDelay = Math.random() * 2 + 's';
        
        container.appendChild(heart);
        
        setTimeout(() => {
            heart.remove();
        }, 10000);
    }
    
    // Create hearts periodically
    setInterval(createHeart, 800);
    
    // Initial hearts
    for (let i = 0; i < 5; i++) {
        setTimeout(createHeart, i * 200);
    }
}

// ==================== YES PAGE FUNCTIONS ==================== //
function initYesPage() {
    // Massive confetti celebration
    celebratoryConfetti();
    
    // Typewriter effect for message
    setTimeout(() => {
        typewriterEffect();
    }, 2000);
    
    // Create falling petals
    createFallingPetals();
}

function celebratoryConfetti() {
    const duration = 4000;
    const end = Date.now() + duration;
    
    const colors = ['#ff1744', '#ff4569', '#ff6b88', '#ffc0cb', '#ffb6c1', '#f8b4d9'];
    
    // Main burst
    setTimeout(() => {
        confetti({
            particleCount: 150,
            spread: 120,
            origin: { y: 0.6 },
            colors: colors,
            startVelocity: 50,
            ticks: 400,
            gravity: 1,
            scalar: 1.2
        });
    }, 300);
    
    // Side bursts
    (function frame() {
        confetti({
            particleCount: 6,
            angle: 60,
            spread: 60,
            origin: { x: 0, y: 0.8 },
            colors: colors,
            gravity: 1.2,
            ticks: 300
        });
        
        confetti({
            particleCount: 6,
            angle: 120,
            spread: 60,
            origin: { x: 1, y: 0.8 },
            colors: colors,
            gravity: 1.2,
            ticks: 300
        });
        
        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());
    
    // Top burst
    setTimeout(() => {
        confetti({
            particleCount: 100,
            spread: 160,
            origin: { y: 0.3 },
            colors: colors,
            startVelocity: 40,
            ticks: 350,
            gravity: 0.8
        });
    }, 1200);
}

function typewriterEffect() {
    const textElement = document.getElementById('typewriterText');
    const cursor = document.getElementById('typingCursor');
    
    const message = `You are My Buggu, My Panda, My Hukum Ji 🥰

I'm so grateful for every moment we share together, every laugh, every smile.

You light up my world in ways I never imagined possible. 🌟

Being with you feels like coming home—safe, warm, and full of love.

Thank you for being you, for choosing me, for making every day brighter.

You improved me in every way possible and you made me a better human, a better man.

Without you I can't imagine how bad could I end up in my life. Thank You for all the things My Loveeee 💖✨.

Happy Rose Day, my love. You'll always be my forever Valentine. 💖✨`;
    
    let index = 0;
    const speed = 40; // milliseconds per character
    
    function type() {
        if (index < message.length) {
            textElement.textContent = message.substring(0, index + 1);
            index++;
            setTimeout(type, speed);
        } else {
            // Hide cursor when done
            setTimeout(() => {
                cursor.style.display = 'none';
            }, 1000);
        }
    }
    
    type();
}

function createFallingPetals() {
    const container = document.querySelector('.petals-container');
    if (!container) return;
    
    function createPetal() {
        const petal = document.createElement('div');
        petal.classList.add('falling-petal');
        petal.style.left = Math.random() * 100 + '%';
        petal.style.animationDuration = (Math.random() * 5 + 8) + 's';
        petal.style.animationDelay = Math.random() * 3 + 's';
        petal.style.transform = `rotate(${Math.random() * 360}deg)`;
        
        container.appendChild(petal);
        
        setTimeout(() => {
            petal.remove();
        }, 15000);
    }
    
    // Create petals periodically
    setInterval(createPetal, 600);
    
    // Initial petals
    for (let i = 0; i < 8; i++) {
        setTimeout(createPetal, i * 300);
    }
}
