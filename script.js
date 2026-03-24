// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    const envelopeContainer = document.getElementById('envelopeContainer');
    const envelope = document.getElementById('envelope');
    const mainContent = document.getElementById('mainContent');
    const balloonsContainer = document.getElementById('balloonsContainer');
    
    let balloons = [];
    let currentDraggedBalloon = null;
    let startX = 0, startY = 0;
    let animationFrameId = null;
    
    // Create balloons with different shades of pink and red
    const balloonColors = [
        '#ff6b6b', '#ff8787', '#ffa5a5', '#ffc2c2', 
        '#ff9999', '#ffb3b3', '#ff4d4d', '#ff3333', '#ff8888', '#ffaaaa'
    ];
    
    // Create balloons function
    function createBalloons() {
        const balloonCount = 12;
        
        for (let i = 0; i < balloonCount; i++) {
            const balloon = document.createElement('div');
            balloon.className = 'balloon';
            const color = balloonColors[Math.floor(Math.random() * balloonColors.length)];
            
            // Random position
            const left = Math.random() * (window.innerWidth - 100);
            const top = Math.random() * (window.innerHeight - 150);
            
            balloon.style.left = left + 'px';
            balloon.style.top = top + 'px';
            
            // Store random floating properties
            balloon.dataset.floatSpeedX = (Math.random() * 0.5 + 0.3).toFixed(2);
            balloon.dataset.floatSpeedY = (Math.random() * 0.5 + 0.3).toFixed(2);
            balloon.dataset.floatDirectionX = Math.random() > 0.5 ? 1 : -1;
            balloon.dataset.floatDirectionY = Math.random() > 0.5 ? 1 : -1;
            balloon.dataset.floatRange = (Math.random() * 40 + 20).toFixed(0);
            balloon.dataset.floatOriginX = left;
            balloon.dataset.floatOriginY = top;
            
            // SVG Balloon
            balloon.innerHTML = `
                <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M40 8 C22 8 12 24 12 38 C12 52 28 68 40 68 C52 68 68 52 68 38 C68 24 58 8 40 8Z" fill="${color}" stroke="#ff9999" stroke-width="2"/>
                    <path d="M40 68 L40 78 L35 78 L40 78 L45 78 L40 78" fill="${color}" stroke="#ff9999" stroke-width="2"/>
                    <circle cx="40" cy="38" r="4" fill="white"/>
                    <line x1="40" y1="42" x2="40" y2="68" stroke="#ff9999" stroke-width="1.5"/>
                </svg>
            `;
            
            // Make balloons draggable
            makeDraggable(balloon);
            
            balloonsContainer.appendChild(balloon);
            balloons.push(balloon);
        }
        
        // Start floating animation
        startFloatingAnimation();
    }
    
    // Make element draggable
    function makeDraggable(element) {
        let isDragging = false;
        let dragStartX = 0, dragStartY = 0;
        let originalLeft = 0, originalTop = 0;
        
        element.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            isDragging = true;
            currentDraggedBalloon = element;
            
            // Store original position
            originalLeft = parseFloat(element.style.left);
            originalTop = parseFloat(element.style.top);
            
            const rect = element.getBoundingClientRect();
            dragStartX = e.clientX - rect.left;
            dragStartY = e.clientY - rect.top;
            
            element.style.cursor = 'grabbing';
            element.style.zIndex = '1000';
            element.style.transition = 'none';
            
            // Stop floating animation for this balloon while dragging
            element.dataset.isDragging = 'true';
            
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        });
        
        function onMouseMove(e) {
            if (!isDragging) return;
            
            let newLeft = e.clientX - dragStartX;
            let newTop = e.clientY - dragStartY;
            
            // Keep within window bounds
            newLeft = Math.max(0, Math.min(window.innerWidth - element.offsetWidth, newLeft));
            newTop = Math.max(0, Math.min(window.innerHeight - element.offsetHeight, newTop));
            
            element.style.left = newLeft + 'px';
            element.style.top = newTop + 'px';
            
            // Update floating origin to new position
            element.dataset.floatOriginX = newLeft;
            element.dataset.floatOriginY = newTop;
        }
        
        function onMouseUp() {
            if (!isDragging) return;
            isDragging = false;
            element.style.cursor = 'grab';
            element.style.zIndex = '25';
            element.style.transition = '';
            delete element.dataset.isDragging;
            currentDraggedBalloon = null;
            
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        }
    }
    
    // Start floating animation for all balloons
    function startFloatingAnimation() {
        let lastTimestamp = 0;
        
        function animateBalloons(currentTime) {
            if (!lastTimestamp) {
                lastTimestamp = currentTime;
                requestAnimationFrame(animateBalloons);
                return;
            }
            
            // Update balloon positions
            balloons.forEach(balloon => {
                // Skip if balloon is being dragged
                if (balloon.dataset.isDragging === 'true') return;
                
                // Get floating properties
                let floatX = parseFloat(balloon.dataset.floatX || 0);
                let floatY = parseFloat(balloon.dataset.floatY || 0);
                const speedX = parseFloat(balloon.dataset.floatSpeedX);
                const speedY = parseFloat(balloon.dataset.floatSpeedY);
                let directionX = parseFloat(balloon.dataset.floatDirectionX);
                let directionY = parseFloat(balloon.dataset.floatDirectionY);
                const range = parseFloat(balloon.dataset.floatRange);
                const originX = parseFloat(balloon.dataset.floatOriginX);
                const originY = parseFloat(balloon.dataset.floatOriginY);
                
                // Update floating position with smooth movement
                floatX += speedX * directionX;
                floatY += speedY * directionY;
                
                // Reverse direction if超出 range
                if (Math.abs(floatX) >= range) {
                    directionX *= -1;
                    floatX = directionX * range;
                    balloon.dataset.floatDirectionX = directionX;
                }
                if (Math.abs(floatY) >= range) {
                    directionY *= -1;
                    floatY = directionY * range;
                    balloon.dataset.floatDirectionY = directionY;
                }
                
                // Store updated float values
                balloon.dataset.floatX = floatX;
                balloon.dataset.floatY = floatY;
                
                // Apply position
                const newLeft = originX + floatX;
                const newTop = originY + floatY;
                
                // Ensure within bounds
                const boundedLeft = Math.max(0, Math.min(window.innerWidth - balloon.offsetWidth, newLeft));
                const boundedTop = Math.max(0, Math.min(window.innerHeight - balloon.offsetHeight, newTop));
                
                balloon.style.left = boundedLeft + 'px';
                balloon.style.top = boundedTop + 'px';
                
                // Update origin if we had to bound it
                if (boundedLeft !== newLeft || boundedTop !== newTop) {
                    balloon.dataset.floatOriginX = boundedLeft;
                    balloon.dataset.floatOriginY = boundedTop;
                }
            });
            
            requestAnimationFrame(animateBalloons);
        }
        
        requestAnimationFrame(animateBalloons);
    }
    
    // Open envelope on click
    envelope.addEventListener('click', () => {
        envelope.classList.add('open');
        
        // Wait for animation to complete
        setTimeout(() => {
            envelopeContainer.classList.add('hide');
            
            setTimeout(() => {
                envelopeContainer.style.display = 'none';
                mainContent.classList.add('show');
                
                // Create balloons after main content appears
                createBalloons();
                
                // Add confetti effect
                createConfetti();
                
                // Add floating hearts periodically
                setInterval(() => {
                    if (mainContent.classList.contains('show')) {
                        createFloatingHearts();
                    }
                }, 5000);
            }, 500);
        }, 800);
    });
    
    // Create confetti effect
    function createConfetti() {
        const colors = ['#ff6b6b', '#ff8787', '#ffa5a5', '#ffc2c2', '#ff9999'];
        
        for (let i = 0; i < 150; i++) {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.width = Math.random() * 8 + 4 + 'px';
            confetti.style.height = Math.random() * 8 + 4 + 'px';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.left = Math.random() * window.innerWidth + 'px';
            confetti.style.top = '-20px';
            confetti.style.pointerEvents = 'none';
            confetti.style.zIndex = '999';
            confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0%';
            confetti.style.opacity = Math.random() * 0.7 + 0.3;
            
            document.body.appendChild(confetti);
            
            const duration = Math.random() * 3 + 2;
            const rotation = Math.random() * 360;
            
            confetti.animate([
                { transform: `translateY(0px) rotate(0deg)`, opacity: 1 },
                { transform: `translateY(${window.innerHeight}px) rotate(${rotation}deg)`, opacity: 0 }
            ], {
                duration: duration * 1000,
                easing: 'linear',
                fill: 'forwards'
            });
            
            setTimeout(() => {
                confetti.remove();
            }, duration * 1000);
        }
    }
    
    // Create floating hearts
    function createFloatingHearts() {
        for (let i = 0; i < 8; i++) {
            const heart = document.createElement('div');
            heart.innerHTML = '❤️';
            heart.style.position = 'fixed';
            heart.style.left = Math.random() * window.innerWidth + 'px';
            heart.style.bottom = '-20px';
            heart.style.fontSize = Math.random() * 20 + 15 + 'px';
            heart.style.pointerEvents = 'none';
            heart.style.zIndex = '999';
            heart.style.opacity = '0.8';
            
            document.body.appendChild(heart);
            
            const duration = Math.random() * 2 + 1;
            
            heart.animate([
                { transform: `translateY(0px) rotate(0deg)`, opacity: 0.8 },
                { transform: `translateY(-${window.innerHeight}px) rotate(360deg)`, opacity: 0 }
            ], {
                duration: duration * 1000,
                easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
                fill: 'forwards'
            });
            
            setTimeout(() => {
                heart.remove();
            }, duration * 1000);
        }
    }
    
    // Handle window resize to reposition balloons
    window.addEventListener('resize', () => {
        balloons.forEach(balloon => {
            const left = parseFloat(balloon.style.left);
            const top = parseFloat(balloon.style.top);
            
            if (left + balloon.offsetWidth > window.innerWidth) {
                const newLeft = Math.max(0, window.innerWidth - balloon.offsetWidth);
                balloon.style.left = newLeft + 'px';
                balloon.dataset.floatOriginX = newLeft;
            }
            if (top + balloon.offsetHeight > window.innerHeight) {
                const newTop = Math.max(0, window.innerHeight - balloon.offsetHeight);
                balloon.style.top = newTop + 'px';
                balloon.dataset.floatOriginY = newTop;
            }
        });
    });
    
    // Add hover effect to images
    const images = document.querySelectorAll('.image-item');
    images.forEach(img => {
        img.addEventListener('mouseenter', () => {
            img.style.transform = 'translateY(-10px)';
        });
        
        img.addEventListener('mouseleave', () => {
            img.style.transform = 'translateY(0px)';
        });
    });
    
    // Optional: Add a "Happy Birthday" message in console for fun
    console.log('%c🎉 HAPPY BIRTHDAY RACHEL! 🎉', 'color: #ff6b6b; font-size: 20px; font-weight: bold;');
    console.log('%cYou are an amazing friend!', 'color: #ff9999; font-size: 14px;');
});