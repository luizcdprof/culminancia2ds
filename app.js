/* ==========================================================================
   CYBERSECURITY // 2DS VILA BELA — SCRIPT UNIFICADO DO PROJETO
   ========================================================================== */

const API_URL = "https://script.google.com/macros/s/AKfycbyE_ztyWw4ChlBYGy8s5TZ9-s8DK-B9tCRbceLiFkW7IrHb8LPFcF5tQpTCJLtukLkiMw/exec";

/* ---------- UTILITÁRIO COMPARTILHADO: FUNDO MATRIX ---------- */
function initMatrixBackground(brightHead = false) {
    const canvas = document.getElementById("matrix-canvas");
    if (!canvas) return null;

    const ctx = canvas.getContext("2d");
    const chars = "0101010101010101abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%^&*";
    const fontSize = 16;
    let drops = [];

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        const columns = Math.floor(canvas.width / fontSize);
        drops = Array.from({ length: columns }, () => Math.random() * -50);
    }

    resize();
    window.addEventListener("resize", resize);

    setInterval(() => {
        ctx.fillStyle = "rgba(3, 5, 10, 0.08)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = "bold " + fontSize + "px monospace";

        for (let i = 0; i < drops.length; i++) {
            const text = chars[Math.floor(Math.random() * chars.length)];
            const x = i * fontSize;
            const y = drops[i] * fontSize;

            if (brightHead) {
                ctx.fillStyle = "#ccffda";
                ctx.fillText(text, x, y);
                ctx.fillStyle = "#00ff41";
                ctx.fillText(chars[Math.floor(Math.random() * chars.length)], x, y - fontSize);
            } else {
                ctx.fillStyle = "#00ff41";
                ctx.fillText(text, x, y);
            }

            if (y > canvas.height && Math.random() > 0.975) drops[i] = 0;
            drops[i]++;
        }
    }, 35);

    return resize;
}

/* ---------- FORMATADORES DE DATA, HORA E MÁSCARA (GOOGLE SHEETS) ---------- */
function formatarHoraCaptura(rawHora) {
    if (!rawHora) return "--:--:--";
    const str = String(rawHora).trim();

    // Extrai HH:MM:SS de "Sat Dec 30 1899 17:22:24 GMT-0306..." ou "17:22:24"
    const match = str.match(/(\d{2}:\d{2}:\d{2})/);
    if (match) return match[1];

    const d = new Date(str);
    if (!isNaN(d.getTime())) {
        return d.toLocaleTimeString("pt-BR", { hour12: false });
    }
    return str;
}

function formatarDataCaptura(rawHora) {
    if (rawHora) {
        const str = String(rawHora).trim();
        // Caso o timestamp da planilha traga data real (ex: ISO ou YYYY-MM-DD ou DD/MM/YYYY) e não seja 1899
        const brMatch = str.match(/(\d{2}\/\d{2}\/\d{4})/);
        if (brMatch && !brMatch[1].endsWith("1899")) return brMatch[1];

        const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (isoMatch && isoMatch[1] !== "1899") {
            return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
        }

        if (!str.includes("1899") && str.length > 10) {
            const d = new Date(str);
            if (!isNaN(d.getTime()) && d.getFullYear() > 1900) {
                return d.toLocaleDateString("pt-BR");
            }
        }
    }
    // Se a célula da planilha guarda apenas o horário (padrão 1899 do Sheets), usa a data atual
    return new Date().toLocaleDateString("pt-BR");
}

function formatarNascimento(rawNasc) {
    if (!rawNasc) return "--/--/----";
    const str = String(rawNasc).trim();

    // Caso 1: Formato YYYY-MM-DD (ex: "1981-06-03")
    const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
        return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
    }

    // Caso 2: Já está em DD/MM/YYYY
    const brMatch = str.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if (brMatch) {
        return str.slice(0, 10);
    }

    // Caso 3: String Date serializada pelo Apps Script (ex: "Wed Jun 03 1981 00:00:00 GMT-0300...")
    const meses = {
        Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
        Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12"
    };
    const engMatch = str.match(/^[A-Za-z]{3}\s+([A-Za-z]{3})\s+(\d{2})\s+(\d{4})/);
    if (engMatch && meses[engMatch[1]]) {
        return `${engMatch[2]}/${meses[engMatch[1]]}/${engMatch[3]}`;
    }

    const d = new Date(str);
    if (!isNaN(d.getTime())) {
        const dia = String(d.getUTCDate()).padStart(2, "0");
        const mes = String(d.getUTCMonth() + 1).padStart(2, "0");
        const ano = d.getUTCFullYear();
        return `${dia}/${mes}/${ano}`;
    }

    return str;
}

function maskEmail(email) {
    if (!email) return "***";
    const str = String(email).trim();
    if (str.includes("@")) {
        const [u, d] = str.split("@");
        return u.slice(0, 3) + "***@" + d;
    }
    return str.slice(0, 3) + "***";
}

function maskSocial(social) {
    if (!social) return "@****";
    const str = String(social).trim();
    const handle = str.startsWith("@") ? str.slice(1) : str;
    if (handle.length <= 2) return "@" + "*".repeat(handle.length);
    return "@**" + handle.slice(2);
}

function maskNascimento(rawNasc) {
    const fmt = formatarNascimento(rawNasc);
    const match = fmt.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (match) {
        const [, dia, mes, ano] = match;
        return `${dia[0]}*/${mes}/${ano.slice(0, 2)}**`;
    }
    return fmt;
}

/* ==========================================================================
   1. MÓDULO: SLIDES.HTML
   ========================================================================== */
function initSlidesPage() {
    const slides = document.querySelectorAll(".slide");
    let current = 0;

    // Áudio de fundo (Suno)
    const bgMusic = document.getElementById("bg-music");
    const audioBtn = document.getElementById("audio-btn");
    const audioIcon = document.getElementById("audio-icon");
    const audioText = document.getElementById("audio-text");
    bgMusic.volume = 0.4;
    let userMuted = false;

    function updateAudioUI(isPlaying) {
        const pct = Math.round(bgMusic.volume * 100);
        const isMobile = window.innerWidth <= 900;
        if (isPlaying) {
            audioIcon.textContent = "🔊";
            audioText.textContent = isMobile ? `Som On (${pct}%)` : `Trilha On [M] (Vol: ${pct}%)`;
            audioBtn.classList.add("active");
        } else {
            audioIcon.textContent = "🔇";
            audioText.textContent = isMobile ? `Som Off (${pct}%)` : `Trilha Off [M] (Vol: ${pct}%)`;
            audioBtn.classList.remove("active");
        }
    }

    function startBgMusic() {
        if (!userMuted && bgMusic.paused) {
            bgMusic.play().then(() => updateAudioUI(true)).catch(() => updateAudioUI(false));
        }
    }

    window.toggleMusic = function () {
        if (!bgMusic.paused) {
            bgMusic.pause();
            userMuted = true;
            updateAudioUI(false);
        } else {
            userMuted = false;
            bgMusic.play().then(() => updateAudioUI(true)).catch(() => {});
        }
    };

    // Efeitos sonoros procedurais
    let audioCtx = null;
    function initAudio() {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === "suspended") audioCtx.resume();
    }

    function playTransitionSound() {
        initAudio();
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.25);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.28);
    }

    function playGlitchSound() {
        initAudio();
        const now = audioCtx.currentTime;
        const duration = 0.42;
        const bufferSize = Math.floor(audioCtx.sampleRate * duration);
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);

        let hold = 0;
        for (let i = 0; i < bufferSize; i++) {
            const progress = i / bufferSize;
            const gate = (Math.sin(progress * 55) > -0.25) ? 1 : 0.05;
            if (i % 6 === 0) hold = (Math.random() * 2 - 1);
            data[i] = hold * gate;
        }

        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;

        const bandpass = audioCtx.createBiquadFilter();
        bandpass.type = "bandpass";
        bandpass.frequency.setValueAtTime(2800, now);
        bandpass.frequency.linearRampToValueAtTime(4200, now + duration * 0.5);
        bandpass.frequency.linearRampToValueAtTime(1900, now + duration);
        bandpass.Q.value = 1.8;

        const hum = audioCtx.createOscillator();
        hum.type = "sawtooth";
        hum.frequency.setValueAtTime(120, now);
        const humGain = audioCtx.createGain();
        humGain.gain.setValueAtTime(0.06, now);
        humGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        const mainGain = audioCtx.createGain();
        mainGain.gain.setValueAtTime(0.22, now);
        mainGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noise.connect(bandpass);
        bandpass.connect(mainGain);
        mainGain.connect(audioCtx.destination);

        hum.connect(humGain);
        humGain.connect(audioCtx.destination);

        noise.start(now);
        hum.start(now);
        hum.stop(now + duration);
    }

    // Navegação
    function updateSlideIndicator() {
        const isMobile = window.innerWidth <= 900;
        document.getElementById("slide-indicator").textContent = isMobile
            ? `${current + 1} / ${slides.length}`
            : `Slide ${current + 1} / ${slides.length}`;
    }

    function showSlide(n) {
        if (n < 0 || n >= slides.length) return;
        slides[current].classList.remove("active");
        current = n;
        slides[current].classList.add("active");
        slides[current].scrollTop = 0;
        updateSlideIndicator();

        if (current === 1) {
            playGlitchSound();
            glitchAnimation();
        }
        if (current === 6) {
            fetchLiveResults();
        }
    }

    window.navNext = function (e) {
        if (e) e.stopPropagation();
        if (current >= slides.length - 1) return;
        playTransitionSound();
        showSlide(current + 1);
    };

    window.navPrev = function (e) {
        if (e) e.stopPropagation();
        if (current <= 0) return;
        playTransitionSound();
        showSlide(current - 1);
    };

    document.addEventListener("click", (e) => {
        if (e.target.closest("#audio-btn") || e.target.closest(".footer-nav") || e.target.closest(".victim-list")) {
            return;
        }
        if (!userMuted && bgMusic.paused) {
            startBgMusic();
            if (current === 0) return;
        }
        if (e.clientX < window.innerWidth * 0.25) {
            window.navPrev();
        } else {
            window.navNext();
        }
    });

    document.addEventListener("keydown", (e) => {
        startBgMusic();

        if (e.key === "ArrowRight" || e.key === " ") {
            e.preventDefault();
            window.navNext();
        }
        if (e.key === "ArrowLeft") {
            e.preventDefault();
            window.navPrev();
        }
        if (e.key.toLowerCase() === "m") {
            window.toggleMusic();
        }
        if (e.key === "+" || e.key === "=" || e.code === "NumpadAdd") {
            bgMusic.volume = Math.min(1, +(bgMusic.volume + 0.1).toFixed(1));
            updateAudioUI(!bgMusic.paused);
        }
        if (e.key === "-" || e.key === "_" || e.code === "NumpadSubtract") {
            bgMusic.volume = Math.max(0, +(bgMusic.volume - 0.1).toFixed(1));
            updateAudioUI(!bgMusic.paused);
        }
    });

    // Glitch Slide 2
    function glitchAnimation() {
        const img = document.getElementById("hacker-pic");
        if (!img) return;
        let count = 0;
        const interval = setInterval(() => {
            img.style.filter = `hue-rotate(${Math.random() * 360}deg) contrast(${1.2 + Math.random()}) saturate(${Math.random() * 3}) invert(${Math.random() > 0.9 ? 1 : 0})`;
            img.style.transform = `translate(${(Math.random() - 0.5) * 14}px, ${(Math.random() - 0.5) * 8}px)`;
            setTimeout(() => {
                img.style.filter = "none";
                img.style.transform = "translate(0, 0)";
            }, 55);
            count++;
            if (count > 7) clearInterval(interval);
        }, 110);
    }

    setInterval(() => {
        if (current === 1 && Math.random() > 0.65) {
            playGlitchSound();
            glitchAnimation();
        }
    }, 4200);

    // Matrix contínuo + atualização de UI ao redimensionar
    initMatrixBackground(true);
    window.addEventListener("resize", () => {
        updateAudioUI(!bgMusic.paused);
        updateSlideIndicator();
    });

    updateAudioUI(false);
    updateSlideIndicator();
    startBgMusic();

    // Sincronia com planilha + rolagem automática bidirecional (vai e volta)
    let autoScrollPaused = false;
    let scrollPauseTimer = null;
    let scrollDirection = 1;
    let lastVictimSignature = "";

    const victimListEl = document.getElementById("slide-victim-list");

    ["wheel", "touchstart", "mousedown"].forEach(evt => {
        victimListEl.addEventListener(evt, () => {
            autoScrollPaused = true;
            clearTimeout(scrollPauseTimer);
            scrollPauseTimer = setTimeout(() => { autoScrollPaused = false; }, 4000);
        }, { passive: true });
    });

    setInterval(() => {
        if (current !== 6 || autoScrollPaused) return;
        const maxScroll = victimListEl.scrollHeight - victimListEl.clientHeight;
        if (maxScroll <= 0) return;

        if (scrollDirection === 1) {
            if (victimListEl.scrollTop >= maxScroll - 1) {
                autoScrollPaused = true;
                setTimeout(() => {
                    scrollDirection = -1;
                    autoScrollPaused = false;
                }, 1800);
            } else {
                victimListEl.scrollTop += 1;
            }
        } else {
            if (victimListEl.scrollTop <= 0) {
                autoScrollPaused = true;
                setTimeout(() => {
                    scrollDirection = 1;
                    autoScrollPaused = false;
                }, 1800);
            } else {
                victimListEl.scrollTop -= 1;
            }
        }
    }, 20);

    async function fetchLiveResults() {
        try {
            const res = await fetch(API_URL + "?t=" + Date.now(), { redirect: "follow" });
            const data = await res.json();
            document.getElementById("slide-cnt-form").textContent = data.totalForms;
            document.getElementById("slide-cnt-qr").textContent = data.totalQrScans;

            if (data.capturas.length === 0) {
                victimListEl.innerHTML = `<div class="victim-row">[+] ${data.totalQrScans} dispositivos escaneando QR Code desconhecido detectados.</div>`;
                return;
            }

            const newSignature = data.capturas.length + "_" + (data.capturas[0]?.hora || "");
            if (newSignature !== lastVictimSignature) {
                lastVictimSignature = newSignature;
                victimListEl.innerHTML = data.capturas.map(c => {
                    const horaFmt = formatarHoraCaptura(c.hora);
                    const dataFmt = formatarDataCaptura(c.hora);
                    const nascFmt = maskNascimento(c.nasc);
                    return `
                        <div class="victim-row">
                            <div>[CAPTURADO às ${horaFmt} do dia ${dataFmt}]</div>
                            <div>Nome: <b>${c.nome}</b> | E-mail: ${maskEmail(c.email)}</div>
                            <div>Rede Social: ${maskSocial(c.social)} | Nasc: ${nascFmt}</div>
                        </div>
                    `;
                }).join("");
            }
        } catch (e) {}
    }

    setInterval(fetchLiveResults, 5000);
}

/* ==========================================================================
   2. MÓDULO: QRCODE.HTML
   ========================================================================== */
function initQrCodePage() {
    const qrContainer = document.getElementById("qrcode");
    if (qrContainer && typeof QRCode !== "undefined") {
        new QRCode(qrContainer, {
            text: "https://luizcdprof.github.io/culminancia2ds/powned.html",
            width: 280,
            height: 280,
            colorDark: "#03050a",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
    }

    window.abrirTerminal = function (e) {
        if (e && e.target.closest("a")) return;
        window.location.href = "action.html";
    };

    initMatrixBackground(false);
}

/* ==========================================================================
   3. MÓDULO: ACTION.HTML (TERMINAL INTERATIVO)
   ========================================================================== */
function initActionPage() {
    const sequence = [
        {
            cmd: "whois springfield-nuclear.internal",
            progress: 25,
            output: `<span class="output-text">Domain Name: SPRINGFIELD-NUCLEAR.INTERNAL
Registry Domain ID: 98412094_SNPP_VRSN
Owner: BURNS ENTERPRISES / SPRINGFIELD POWER
Name Server: NS1.SNPP-CLOUD.INTERNAL (10.240.88.2)
Admin IP Range: 10.240.88.0/24
Status: clientTransferProhibited</span>`
        },
        {
            cmd: "nmap -sS -sV -p 22,80,443,3306 10.240.88.12",
            progress: 48,
            output: `<span class="output-text">Starting Nmap 7.94SVN at 2026-11-28 10:14 -03
Nmap scan report for sector7g.springfield-nuclear (10.240.88.12)
Host is up (0.0041s latency).

PORT     STATE    SERVICE  VERSION
22/tcp   <span class="warn">open</span>     ssh      OpenSSH 9.6p1 Ubuntu
80/tcp   <span class="danger">filtered</span> http     nginx reverse-proxy
443/tcp  <span class="warn">open</span>     ssl/http SNPP-CloudGateway 2.4
3306/tcp <span class="danger">filtered</span> mysql    MySQL 8.0.36

Nmap done: 1 IP address (1 host up) scanned in 2.18 seconds</span>`
        },
        {
            cmd: "ufw status verbose",
            progress: 68,
            output: `<span class="output-text">Status: active
Logging: on (low)
Default: deny (incoming), allow (outgoing), disabled (routed)

To                         Action      From
--                         ------      ----
22/tcp (OpenSSH)           ALLOW IN    10.240.88.0/24
443/tcp (HTTPS-Cloud)      <span class="warn">ALLOW IN    Anywhere (VULN_BYPASS_DETECTED)</span>
3306/tcp                   DENY IN     Anywhere</span>`
        },
        {
            cmd: "hydra -l c.burns -P /usr/share/wordlists/rockyou.txt ssh://10.240.88.12",
            progress: 88,
            output: `<span class="output-text">Hydra v9.5 starting at 2026-11-28 10:15:02
[DATA] max 16 tasks per 1 server, overall 16 tasks, 14344399 login tries
[ATTEMPT] target 10.240.88.12 - login "c.burns" - pass "smithers" - 1 of 14344399
<span class="warn">[22][ssh] host: 10.240.88.12   login: c.burns   password: Excelente@Bobo1922!</span>
1 of 1 target successfully completed, 1 valid password found</span>`
        },
        {
            cmd: "ssh c.burns@10.240.88.12 -i id_rsa_exploit",
            progress: 100,
            output: `<span class="info">Authenticating with public key "rsa-key-2026" from agent...
Welcome to Springfield Nuclear Power Plant Cloud OS (GNU/Linux 6.8.0)
Last login: Sat Nov 28 09:42:11 2026 from 172.58.99.201
[!] PRIVILEGE ESCALATION SUCCESSFUL -> UID=0 (ROOT)</span>`
        }
    ];

    let stepIdx = 0;
    let charIdx = 0;
    let isFinished = false;

    const historyEl = document.getElementById("history");
    const currentCmdEl = document.getElementById("current-cmd");
    const mainTerm = document.getElementById("main-terminal");
    const pBar = document.getElementById("p-bar");
    const pLabel = document.getElementById("percent-label");
    const statusMsg = document.getElementById("status-msg");
    const alertBox = document.getElementById("alert-overlay");

    document.addEventListener("keydown", (e) => {
        if (["Space", "ArrowUp", "ArrowDown"].includes(e.code)) {
            e.preventDefault();
        }
        if (e.key === "Escape") {
            alertBox.style.display = "none";
            document.querySelectorAll(".hacked-window").forEach(w => w.style.display = "none");
            return;
        }
        if (isFinished) return;
        if (["Shift", "Control", "Alt", "CapsLock", "Tab"].includes(e.key)) return;

        const currentStep = sequence[stepIdx];
        if (charIdx < currentStep.cmd.length) {
            currentCmdEl.textContent += currentStep.cmd[charIdx];
            charIdx++;
            mainTerm.scrollTop = mainTerm.scrollHeight;

            if (charIdx === currentStep.cmd.length) {
                executeCommand(currentStep);
            }
        }
    });

    function executeCommand(step) {
        const block = document.createElement("div");
        block.style.marginBottom = "12px";
        block.innerHTML = `<span class="prompt">root@kali-node-01:~# </span><span class="cmd-text">${step.cmd}</span>\n${step.output}`;
        historyEl.appendChild(block);

        currentCmdEl.textContent = "";
        charIdx = 0;
        stepIdx++;

        pBar.style.width = step.progress + "%";
        pLabel.textContent = step.progress + "%";
        mainTerm.scrollTop = mainTerm.scrollHeight;

        if (stepIdx >= sequence.length) {
            isFinished = true;
            statusMsg.textContent = "STATUS: SISTEMA COMPROMETIDO // ACESSO TOTAL";
            statusMsg.className = "danger";
            triggerAccessGranted();
        }
    }

    function triggerAccessGranted() {
        setTimeout(() => {
            alertBox.textContent = "ACCESS GRANTED // SYSTEM COMPROMISED";
            alertBox.style.display = "block";

            setTimeout(() => {
                alertBox.style.display = "none";
                document.getElementById("win-files").style.display = "block";

                setTimeout(() => {
                    document.getElementById("win-employee").style.display = "block";
                }, 2200);

                setTimeout(() => {
                    document.getElementById("win-map").style.display = "block";
                }, 4400);
            }, 5000);
        }, 600);
    }

    const netLog = document.getElementById("network-log");
    const packets = [
        "[TCP] 192.168.1.45:51234 -> 10.240.88.12:443 [SYN]",
        "[TLS] Handshake ClientHello (SNI: sector7g.snpp.local)",
        "[SCAN] Port 22 (SSH) - OPEN (OpenSSH 9.6)",
        "[SCAN] Port 443 (HTTPS) - OPEN (TLS 1.3)",
        "[DNS] Query AAAA springfield-nuclear.internal",
        "[WARN] Firewall rule anomaly on interface eth0",
        "[AUTH] Testing RSA key fingerprint SHA-256...",
        "[ICMP] Echo request -> 10.240.88.12 (TTL=64)"
    ];
    let pktIdx = 0;
    setInterval(() => {
        const line = document.createElement("div");
        line.textContent = packets[pktIdx % packets.length];
        if (line.textContent.includes("WARN")) line.className = "warn";
        netLog.appendChild(line);
        if (netLog.children.length > 13) netLog.removeChild(netLog.firstChild);
        pktIdx++;
    }, 1400);

    const hashEl = document.getElementById("hash-stream");
    setInterval(() => {
        const randHash = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        hashEl.textContent = `SESSION_KEY: ${randHash}... [ACTIVE]`;
    }, 900);
}

/* ==========================================================================
   4. MÓDULO: INDEX.HTML (FORMULÁRIO DE SORTEIO / ENGENHARIA SOCIAL)
   ========================================================================== */
function initFormPage() {
    const form = document.getElementById("leadForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = document.getElementById("btnSubmit");
        btn.textContent = "Registrando...";
        btn.disabled = true;

        const payload = {
            tipo: "form",
            nome: document.getElementById("nome").value,
            email: document.getElementById("email").value,
            social: document.getElementById("social").value,
            nasc: document.getElementById("nasc").value
        };

        try {
            await fetch(API_URL, {
                method: "POST",
                mode: "no-cors",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(payload)
            });
        } catch (err) {}

        document.getElementById("form-box").style.display = "none";
        document.getElementById("success-box").style.display = "block";
    });

    window.resetForm = function () {
        form.reset();
        const btn = document.getElementById("btnSubmit");
        btn.textContent = "Confirmar Participação";
        btn.disabled = false;
        document.getElementById("success-box").style.display = "none";
        document.getElementById("form-box").style.display = "block";
    };
}

/* ==========================================================================
   5. MÓDULO: POWNED.HTML (REGISTRO DE ACESSO DO QR CODE)
   ========================================================================== */
function initPownedPage() {
    fetch(API_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ tipo: "qr_click", userAgent: navigator.platform || "Mobile" })
    }).catch(() => {});
}

/* ==========================================================================
   6. MÓDULO: PANEL.HTML (PAINEL ADMINISTRATIVO AO VIVO)
   ========================================================================== */
function initPanelPage() {
    async function atualizar() {
        try {
            const res = await fetch(API_URL + "?t=" + Date.now(), { redirect: "follow" });
            const data = await res.json();
            document.getElementById("cnt-form").textContent = data.totalForms;
            document.getElementById("cnt-qr").textContent = data.totalQrScans;

            const tbody = document.getElementById("tbody-dados");
            tbody.innerHTML = data.capturas.slice().reverse().map(c => `
                <tr>
                    <td>${formatarHoraCaptura(c.hora)}</td>
                    <td><b>${c.nome}</b></td>
                    <td>${c.email}</td>
                    <td>${c.social}</td>
                    <td>${formatarNascimento(c.nasc)}</td>
                </tr>
            `).join("");
        } catch (e) {
            console.error("Erro ao ler planilha:", e);
        }
    }

    atualizar();
    setInterval(atualizar, 4000);
}

/* ---------- INICIALIZAÇÃO AUTOMÁTICA CONFORME A PÁGINA ATIVA ---------- */
document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;
    if (body.classList.contains("page-slides")) initSlidesPage();
    if (body.classList.contains("page-qrcode")) initQrCodePage();
    if (body.classList.contains("page-action")) initActionPage();
    if (body.classList.contains("page-form")) initFormPage();
    if (body.classList.contains("page-powned")) initPownedPage();
    if (body.classList.contains("page-panel")) initPanelPage();
});
