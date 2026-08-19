       // Options List (Bright colors tailored for Light Blue background)
        const options = [
            { label: "خصم 15%", color: "#0284C7", textColor: "#FFFFFF", desc: "مبروك! حصلت على خصم 15% على دبلومتك القادمة مع EraaSoft." },
            { label: "حظ أوفر", color: "#38BDF8", textColor: "#0F172A", desc: "للأسف المرة دي حظ أوفر! شرفتنا في جناح EraaSoft وننتظرك المرة القادمة." },
            { label: "هات 2 وخد 20%", color: "#F59E0B", textColor: "#0F172A", desc: "عايز الخصم؟ هات 2 من أصحابك واشتركوا مع بعض وخدوا 20% خصم!" },
            { label: "خصم حسب السن", color: "#0D9488", textColor: "#FFFFFF", desc: "مبروك! هتاخد نسبة خصم كتربيعة من عمرك الحالي!" },
            { label: "خصم 10%", color: "#2563EB", textColor: "#FFFFFF", desc: "مبروك! حصلت على خصم فوري 10% مقدم من EraaSoft!" },
            { label: "افتح البوكس", color: "#6366F1", textColor: "#FFFFFF", desc: "يا بختك! افتح الصندوق المباشر واكسب هديتك المفاجأة الآن!" }
        ];

        const canvas = document.getElementById("wheelCanvas");
        const ctx = canvas.getContext("2d");
        const spinBtn = document.getElementById("spinBtn");
        const modal = document.getElementById("resultModal");
        const modalCard = document.getElementById("modalCard");
        const prizeText = document.getElementById("prizeText");
        const prizeDesc = document.getElementById("prizeDesc");

        const numOptions = options.length;
        const arcSize = (2 * Math.PI) / numOptions;
        let currentAngle = 0;
        let isSpinning = false;

        // Web Audio Synthesizer
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

        function playTickSound() {
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(700, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(180, audioCtx.currentTime + 0.04);
            
            gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.04);
            
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.start();
            osc.stop(audioCtx.currentTime + 0.04);
        }

        function playWinSound() {
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
            const notes = [523.25, 659.25, 783.99, 1046.50];
            notes.forEach((freq, idx) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.value = freq;
                
                const startTime = audioCtx.currentTime + (idx * 0.09);
                gain.gain.setValueAtTime(0.3, startTime);
                gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);
                
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                
                osc.start(startTime);
                osc.stop(startTime + 0.35);
            });
        }

        // Draw Wheel Canvas
        function drawWheel() {
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            const radius = canvas.width / 2 - 10;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            for (let i = 0; i < numOptions; i++) {
                const angle = currentAngle + i * arcSize;
                
                // Draw Sector
                ctx.beginPath();
                ctx.fillStyle = options[i].color;
                ctx.moveTo(centerX, centerY);
                ctx.arc(centerX, centerY, radius, angle, angle + arcSize);
                ctx.lineTo(centerX, centerY);
                ctx.fill();

                // Draw Sector Border
                ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
                ctx.lineWidth = 3;
                ctx.stroke();

                // Draw Text
                ctx.save();
                ctx.translate(centerX, centerY);
                ctx.rotate(angle + arcSize / 2);
                ctx.textAlign = "right";
                ctx.fillStyle = options[i].textColor;
                ctx.font = "bold 18px 'Cairo', sans-serif";
                
                ctx.shadowColor = "rgba(0,0,0,0.3)";
                ctx.shadowBlur = 3;
                
                ctx.fillText(options[i].label, radius - 30, 6);
                ctx.restore();
            }

            // Outer Golden Border
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
            ctx.strokeStyle = "#F59E0B";
            ctx.lineWidth = 6;
            ctx.stroke();
        }

        // Initial Draw
        drawWheel();

        // Spin Logic with pure randomness
        function spin() {
            if (isSpinning) return;
            isSpinning = true;

            spinBtn.disabled = true;
            spinBtn.classList.add("opacity-75", "cursor-not-allowed");
            document.getElementById("btnSpinner").classList.remove("hidden");

            // 1. Pick a random winning index (0 to 5)
            const winningIndex = Math.floor(Math.random() * numOptions);

            // 2. Calculate the center angle for the chosen winning sector
            // The pointer is at the top (1.5 * Math.PI rad / 270 deg)
            const pointerAngle = 1.5 * Math.PI;
            
            // Random margin inside sector to prevent always landing exact center
            const marginFraction = 0.15 + (Math.random() * 0.7); // between 15% and 85% inside sector
            const offsetInSector = arcSize * marginFraction;
            
            // Required currentAngle so that sector[winningIndex] lands under pointer
            const desiredSectorOffset = (winningIndex * arcSize) + offsetInSector;
            let targetBaseAngle = pointerAngle - desiredSectorOffset;
            
            // Normalize current angle into [0, 2PI)
            const normalizedCurrent = currentAngle % (2 * Math.PI);
            
            // Calculate minimum delta to reach target base angle
            let angleDelta = (targetBaseAngle - normalizedCurrent) % (2 * Math.PI);
            if (angleDelta < 0) {
                angleDelta += 2 * Math.PI;
            }

            // Add 5 to 8 full spins for excitement
            const extraSpins = (5 + Math.floor(Math.random() * 4)) * 2 * Math.PI;
            const finalAngle = currentAngle + angleDelta + extraSpins;

            const duration = 5000;
            const startAngle = currentAngle;
            const startTime = performance.now();
            let lastSectorIndex = -1;

            function animate(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Ease-Out Quartic curve
                const easeOut = 1 - Math.pow(1 - progress, 4);

                currentAngle = startAngle + (finalAngle - startAngle) * easeOut;
                drawWheel();

                // Track sector passage for sound effects
                const currentNormAngle = (2 * Math.PI - (currentAngle % (2 * Math.PI))) % (2 * Math.PI);
                const currentPointerAngle = (currentNormAngle + (1.5 * Math.PI)) % (2 * Math.PI);
                const currentSectorIndex = Math.floor(currentPointerAngle / arcSize) % numOptions;

                if (currentSectorIndex !== lastSectorIndex) {
                    playTickSound();
                    lastSectorIndex = currentSectorIndex;
                }

                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    isSpinning = false;
                    spinBtn.disabled = false;
                    spinBtn.classList.remove("opacity-75", "cursor-not-allowed");
                    document.getElementById("btnSpinner").classList.add("hidden");

                    showResult(winningIndex);
                }
            }

            requestAnimationFrame(animate);
        }

        // Show Result
        function showResult(winningIndex) {
            const winningOption = options[winningIndex];
            
            prizeText.innerText = winningOption.label;
            prizeDesc.innerText = winningOption.desc;

            if (winningOption.label !== "حظ أوفر") {
                playWinSound();
                confetti({
                    particleCount: 120,
                    spread: 80,
                    origin: { y: 0.6 }
                });
            }

            modal.classList.remove("hidden");
            setTimeout(() => {
                modal.classList.remove("opacity-0");
                modalCard.classList.remove("scale-90");
                modalCard.classList.add("scale-100");
            }, 50);
        }

        // Close Modal
        function closeModal() {
            modal.classList.add("opacity-0");
            modalCard.classList.remove("scale-100");
            modalCard.classList.add("scale-90");
            setTimeout(() => {
                modal.classList.add("hidden");
            }, 300);
        }

        window.addEventListener('resize', drawWheel);
    