  // --- PERSIAPAN KANVAS ---
        const canvas = document.getElementById("gameCanvas");
        const ctx = canvas.getContext("2d");
        const scoreEl = document.getElementById("score");

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        // --- KONFIGURASI GAME ---
        let gravity = 0.5;
        let lift = -8;        // Kekuatan terbang
        let gameSpeed = 6;    // Kecepatan awal
        let score = 0;
        let gameRunning = true;

        // --- PEMAIN (KOTAK) ---
        const player = {
            x: 100,
            y: canvas.height / 2,
            w: 40,
            h: 40,
            dy: 0,
            angle: 0
        };

        // --- OBJEK (RINTANGAN) ---
        let objects = [];
        let particles = [];

        // Fungsi membuat "Tangga"
        function spawnStairs(startX) {
            objects.push({ x: startX,       y: canvas.height - 100, w: 50, h: 50, type: "block" });
            objects.push({ x: startX + 50,  y: canvas.height - 150, w: 50, h: 50, type: "block" });
            objects.push({ x: startX + 100, y: canvas.height - 200, w: 50, h: 50, type: "block" });
            objects.push({ x: startX + 60,  y: canvas.height - 50, w: 40, h: 50, type: "spike" });
        }

        // Fungsi membuat rintangan
        function spawnObstacles() {
            if (!gameRunning) return;
            
            let gap = Math.random() * (400 - 200) + 200; 
            let lastX = objects.length > 0 ? objects[objects.length - 1].x : canvas.width;
            let newX = lastX + gap;
            let rand = Math.random();

            if (rand < 0.3) {
                objects.push({ x: newX, y: canvas.height - 90, w: 40, h: 40, type: "spike" });
            } else if (rand < 0.6) {
                objects.push({ x: newX, y: canvas.height - 250, w: 50, h: 200, type: "block" });
            } else {
                spawnStairs(newX);
            }
        }

        // Isi awal
        for(let i=0; i<5; i++) spawnObstacles();

        // --- INPUT (TERBANG) ---
        function fly() {
            if (!gameRunning) {
                location.reload();
                return;
            }
            player.dy = lift; 
            
            // Efek Api
            for(let i=0; i<5; i++) {
                particles.push({
                    x: player.x,
                    y: player.y + player.h/2,
                    vx: -Math.random() * 5 - 2,
                    vy: (Math.random() - 0.5) * 5,
                    life: 20,
                    color: `hsl(${Math.random()*60 + 10}, 100%, 50%)`
                });
            }
        }

        window.addEventListener("mousedown", fly);
        window.addEventListener("keydown", (e) => { if (e.code === "Space") fly(); });

        // --- LOGIKA UTAMA ---
        function update() {
            if (!gameRunning) return;

            // Skor
            score++;
            scoreEl.innerText = Math.floor(score / 10);
            if (score % 500 === 0) gameSpeed += 0.5;

            // Fisika
            player.dy += gravity;
            player.y += player.dy;

            // Sudut Putar
            if (player.dy < 0) player.angle = -20;
            else player.angle = 20;

            // Batas Layar
            if (player.y + player.h > canvas.height - 50) { 
                player.y = canvas.height - 50 - player.h;
                player.dy = 0;
            }
            if (player.y < 0) player.y = 0;

            // Kelola Rintangan
            if (objects.length < 10) spawnObstacles();

            objects.forEach((obj, index) => {
                obj.x -= gameSpeed;

                if (obj.x + obj.w < 0) objects.splice(index, 1);

                // Tabrakan (Hitbox Padding)
                let p = 8; 
                if (
                    player.x + player.w - p > obj.x + p &&
                    player.x + p < obj.x + obj.w - p &&
                    player.y + player.h - p > obj.y + p &&
                    player.y + p < obj.y + obj.h - p
                ) {
                    gameRunning = false;
                }
            });

            // Kelola Partikel
            particles.forEach((pt, i) => {
                pt.x += pt.vx; pt.y += pt.vy; pt.life--;
                if(pt.life <= 0) particles.splice(i, 1);
            });
        }

        // --- GAMBAR KE LAYAR ---
        function draw() {
            // Bersihkan Layar
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Gambar Lantai
            ctx.fillStyle = "#555";
            ctx.fillRect(0, canvas.height - 50, canvas.width, 50);
            ctx.fillStyle = "#2ecc71";
            ctx.fillRect(0, canvas.height - 50, canvas.width, 5);

            // Gambar Partikel Api
            particles.forEach(pt => {
                ctx.fillStyle = pt.color;
                ctx.fillRect(pt.x, pt.y, 4, 4);
            });

            // Gambar Pemain
            ctx.save();
            ctx.translate(player.x + player.w/2, player.y + player.h/2);
            ctx.rotate(player.angle * Math.PI / 180);
            
            ctx.fillStyle = "#00ccff"; 
            ctx.shadowBlur = 15;
            ctx.shadowColor = "#00ccff";
            ctx.fillRect(-player.w/2, -player.h/2, player.w, player.h);
            
            ctx.fillStyle = "white"; // Mata
            ctx.shadowBlur = 0;
            ctx.fillRect(5, -10, 12, 12);
            ctx.fillStyle = "black";
            ctx.fillRect(10, -5, 5, 5);
            ctx.restore();

            // Gambar Rintangan
            objects.forEach(obj => {
                if (obj.type === "spike") {
                    ctx.fillStyle = "#e74c3c";
                    ctx.beginPath();
                    ctx.moveTo(obj.x, obj.y + obj.h);
                    ctx.lineTo(obj.x + obj.w/2, obj.y);
                    ctx.lineTo(obj.x + obj.w, obj.y + obj.h);
                    ctx.fill();
                } else {
                    ctx.fillStyle = "#f39c12";
                    ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
                    ctx.strokeStyle = "black";
                    ctx.lineWidth = 2;
                    ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
                }
            });

            // Gambar Game Over
            if (!gameRunning) {
                ctx.fillStyle = "rgba(0,0,0,0.8)";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.fillStyle = "red";
                ctx.font = "bold 50px Arial";
                ctx.fillText("CRASH!", canvas.width/2 - 100, canvas.height/2);
                ctx.fillStyle = "white";
                ctx.font = "20px Arial";
                ctx.fillText("Klik untuk Main Lagi", canvas.width/2 - 90, canvas.height/2 + 50);
            }

            requestAnimationFrame(() => {
                update();
                draw();
            });
        }

        // Mulai Game
        draw();