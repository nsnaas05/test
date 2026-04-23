document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Lock Screen Logic ---
    const CORRECT_PIN = '0423';
    let currentPin = '';
    
    const pinDisplayDots = document.querySelectorAll('.pin-display .dot');
    const keys = document.querySelectorAll('.key');
    const lockScreen = document.getElementById('lock-screen');
    const mainContent = document.getElementById('main-content');
    const errorMsg = document.getElementById('pin-error');
    const bgMusic = document.getElementById('bg-music');
    const musicToggleBtn = document.getElementById('music-toggle');

    // Handle pin input
    function handlePinInput(value) {
        if (value === 'clear') {
            currentPin = currentPin.slice(0, -1);
            errorMsg.style.opacity = '0';
        } else {
            if (currentPin.length < 4) {
                currentPin += value;
            }
        }
        updatePinDisplay();
        
        if (currentPin.length === 4) {
            checkPin();
        }
    }

    function updatePinDisplay() {
        pinDisplayDots.forEach((dot, index) => {
            if (index < currentPin.length) {
                dot.classList.add('filled');
            } else {
                dot.classList.remove('filled');
            }
        });
    }

    function checkPin() {
        if (currentPin === CORRECT_PIN) {
            // Success!
            errorMsg.style.opacity = '0';
            setTimeout(() => {
                lockScreen.classList.add('unlocked');
                mainContent.classList.remove('hidden');
                
                // Play music & Start animations
                playAudio();
                startMainExperience();
                
                setTimeout(() => {
                    lockScreen.style.display = 'none';
                }, 1000);
            }, 500);
        } else {
            // Error
            errorMsg.style.opacity = '1';
            document.querySelector('.lock-container').classList.add('shake');
            setTimeout(() => {
                document.querySelector('.lock-container').classList.remove('shake');
                currentPin = '';
                updatePinDisplay();
            }, 500);
        }
    }

    keys.forEach(key => {
        key.addEventListener('click', () => {
            if (!key.classList.contains('key-hidden')) {
                handlePinInput(key.getAttribute('data-value'));
            }
        });
    });

    // Keyboard support for lock screen
    document.addEventListener('keydown', (e) => {
        if (!lockScreen.classList.contains('unlocked')) {
            if (e.key >= '0' && e.key <= '9') {
                handlePinInput(e.key);
            } else if (e.key === 'Backspace') {
                handlePinInput('clear');
            }
        }
    });

    // --- 2. Music Toggle ---
    let isPlaying = false;
    
    function playAudio() {
        bgMusic.volume = 0.5;
        bgMusic.play().then(() => {
            isPlaying = true;
            musicToggleBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
            musicToggleBtn.classList.add('playing');
        }).catch(err => {
            console.log("Audio autoplay prevented by standard browser policy:", err);
            isPlaying = false;
            musicToggleBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
        });
    }

    musicToggleBtn.addEventListener('click', () => {
        if (isPlaying) {
            bgMusic.pause();
            musicToggleBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
            musicToggleBtn.classList.remove('playing');
        } else {
            bgMusic.play();
            musicToggleBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
            musicToggleBtn.classList.add('playing');
        }
        isPlaying = !isPlaying;
    });

    // --- 3. Experience Sequences ---
    function startMainExperience() {
        initHeartsCanvas();
        
        // Wait for fade in, then start Typewriter
        setTimeout(() => {
            startTypewriter();
            initScrollAnimations();
        }, 1500);
    }

    // Typewriter
    const text1 = "اهلاً بحبيبتي وروحي❤️";
    const text2 = "من يوم عرفتك… وانا املك سعادة الدنيا  ✨";
    const typeElem1 = document.getElementById('typewriter-text');
    const typeElem2 = document.getElementById('typewriter-subtext');

    function typeWriter(element, text, speed, callback) {
        let i = 0;
        element.innerHTML = '';
        function type() {
            if (i < text.length) {
                element.innerHTML += text.charAt(i);
                i++;
                setTimeout(type, speed);
            } else if (callback) {
                setTimeout(callback, 500);
            }
        }
        type();
    }

    function startTypewriter() {
        typeWriter(typeElem1, text1, 100, () => {
            typeElem2.classList.remove('hidden');
            typeElem2.classList.add('visible'); // Adds fade-in via CSS
            typeWriter(typeElem2, text2, 80);
        });
    }

    // --- 4. Floating Hearts Canvas ---
    function initHeartsCanvas() {
        const canvas = document.getElementById('hearts-canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        const hearts = [];
        const heartCount = window.innerWidth < 768 ? 20 : 40; // Less on mobile

        class Heart {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = canvas.height + Math.random() * 20;
                this.size = Math.random() * 15 + 5;
                this.speedY = Math.random() * 1 + 0.5;
                this.speedX = (Math.random() - 0.5) * 0.5;
                this.opacity = Math.random() * 0.5 + 0.1;
            }
            update() {
                this.y -= this.speedY;
                this.x += this.speedX;
                if (this.y < -20) {
                    this.y = canvas.height + 20;
                    this.x = Math.random() * canvas.width;
                }
            }
            draw() {
                ctx.save();
                ctx.globalAlpha = this.opacity;
                ctx.fillStyle = '#ffb3c6';
                
                // Draw heart shape
                ctx.beginPath();
                const x = this.x;
                const y = this.y;
                const size = this.size;
                
                ctx.translate(x, y);
                // Draw heart path
                ctx.moveTo(0, size / 4);
                ctx.quadraticCurveTo(0, 0, size / 4, 0);
                ctx.quadraticCurveTo(size / 2, 0, size / 2, size / 4);
                ctx.quadraticCurveTo(size / 2, 0, size * 3 / 4, 0);
                ctx.quadraticCurveTo(size, 0, size, size / 4);
                ctx.quadraticCurveTo(size, size / 2, size / 2, size * 3 / 4);
                ctx.lineTo(0, size / 4);
                
                ctx.fill();
                ctx.restore();
            }
        }

        for (let i = 0; i < heartCount; i++) {
            hearts.push(new Heart());
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < hearts.length; i++) {
                hearts[i].update();
                hearts[i].draw();
            }
            requestAnimationFrame(animate);
        }

        animate();

        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });
    }

    // --- 5. Scroll Animations (IntersectionObserver) ---
    function initScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    
                    // Specific logic for progress section
                    if (entry.target.classList.contains('progress-wrap')) {
                        animateProgress();
                    }
                }
            });
        }, { threshold: 0.2 });

        document.querySelectorAll('.fade-in-scroll').forEach(el => {
            observer.observe(el);
        });
    }

    // --- 6. Progress Bar Animation ---
    let progressAnimated = false;
    function animateProgress() {
        if (progressAnimated) return;
        progressAnimated = true;
        
        const line = document.getElementById('progress-line');
        const hearts = document.querySelectorAll('.stage-heart');
        const msg = document.getElementById('progress-message');
        
        // Ensure container is displayed or logic handles flex
        line.style.width = '100%';
        
        // Trigger hearts in sequence
        hearts.forEach((heart, idx) => {
            setTimeout(() => {
                heart.classList.add('active');
            }, idx * 700 + 500); // Sequence timing matching line fill
        });

        // Show final message
        setTimeout(() => {
            msg.classList.remove('hidden');
        }, hearts.length * 700 + 500);
        
        // For mobile fallback where progress line is hidden
        if(window.innerWidth <= 768) {
            msg.classList.remove('hidden');
        }
    }

    // --- 7. Surprise Section ---
    const surpriseBtn = document.getElementById('surprise-btn');
    const surpriseContent = document.getElementById('surprise-content');

    surpriseBtn.addEventListener('click', () => {
        surpriseBtn.style.display = 'none';
        surpriseContent.classList.remove('hidden');
        surpriseContent.classList.add('fade-in-scroll', 'visible');
        
        // Scroll slightly down to make sure it's in view
        window.scrollBy({ top: 300, behavior: 'smooth' });
    });
});
