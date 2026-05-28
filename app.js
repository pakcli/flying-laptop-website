/* ==========================================================================
   AeroBook Valo - Application Interactions
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // 2. Navbar Scroll Effects
    const header = document.getElementById('main-header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // 3. Mobile Navigation Menu Toggle
    const mobileToggle = document.getElementById('mobile-toggle');
    const mobileClose = document.getElementById('mobile-close');
    const mobileNavOverlay = document.getElementById('mobile-nav-overlay');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    const openMobileNav = () => {
        mobileNavOverlay.classList.add('open');
    };

    const closeMobileNav = () => {
        mobileNavOverlay.classList.remove('open');
    };

    if (mobileToggle) mobileToggle.addEventListener('click', openMobileNav);
    if (mobileClose) mobileClose.addEventListener('click', closeMobileNav);
    mobileLinks.forEach(link => {
        link.addEventListener('click', closeMobileNav);
    });

    // ==========================================================================
    // 4. Flight Simulator Controller Logic
    // ==========================================================================
    const simLaptop = document.getElementById('sim-laptop');
    const simEnergy = document.getElementById('sim-energy');
    const hudAltitude = document.getElementById('hud-altitude');
    const hudStatus = document.getElementById('hud-status');
    const hudBattery = document.getElementById('hud-battery');
    const terminalLogs = document.getElementById('terminal-logs');
    const controlButtons = document.querySelectorAll('.btn-control');
    const simDisplayText = document.getElementById('sim-display-text');

    let simState = {
        status: 'DOCKED', // DOCKED, HOVER, ASCEND, FOLLOW
        altitude: 0.0,
        battery: 100,
        isAutoDocking: false
    };

    // Terminal Logging Helper
    const writeLog = (prefix, message, type = 'system') => {
        const time = new Date().toLocaleTimeString('id-ID', { hour12: false });
        let prefixClass = 'log-accent';
        if (type === 'warning') prefixClass = 'log-accent-pink';
        if (type === 'ai') prefixClass = 'log-accent-violet';

        const p = document.createElement('p');
        p.className = 'log-line';
        p.innerHTML = `[${time}] <span class="${prefixClass}">${prefix}</span> ${message}`;
        terminalLogs.appendChild(p);
        terminalLogs.scrollTop = terminalLogs.scrollHeight;
    };

    // Update HUD display
    const updateHud = () => {
        hudAltitude.textContent = `${simState.altitude.toFixed(1)} m`;
        hudBattery.textContent = `${Math.round(simState.battery)}%`;
        
        hudStatus.className = 'hud-val'; // reset
        if (simState.status === 'DOCKED') {
            hudStatus.textContent = 'DOCKED';
            hudStatus.classList.add('state-docked');
            simDisplayText.textContent = 'AERO_OS v1.0';
        } else if (simState.status === 'HOVER') {
            hudStatus.textContent = 'HOVERING';
            hudStatus.classList.add('state-hover');
            simDisplayText.textContent = 'HOVER_OK';
        } else if (simState.status === 'ASCEND') {
            hudStatus.textContent = 'MAX ALTITUDE';
            hudStatus.classList.add('state-ascend');
            simDisplayText.textContent = 'ALT_MAX_WARN';
        } else if (simState.status === 'FOLLOW') {
            hudStatus.textContent = 'FOLLOW-ME';
            hudStatus.classList.add('state-follow');
            simDisplayText.textContent = 'EYE_LOCKED';
        }
    };

    // Command transition mapping
    const runSimulatorCommand = (action) => {
        if (simState.isAutoDocking && action !== 'dock') {
            writeLog('[WARNING]', 'Gagal memproses. Protokol pendaratan darurat baterai rendah sedang berjalan!', 'warning');
            return;
        }

        // Update active buttons
        controlButtons.forEach(btn => {
            if (btn.getAttribute('data-action') === action) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Remove old animation/transform classes
        simLaptop.classList.remove('state-docked', 'state-hover', 'state-ascend', 'state-follow');

        switch (action) {
            case 'dock':
                simState.status = 'DOCKED';
                simState.altitude = 0.0;
                simLaptop.classList.add('state-docked');
                writeLog('[SYSTEM]', 'Mengaktifkan prosedur pendaratan otomatis (auto-docking)...');
                setTimeout(() => {
                    if (simState.status === 'DOCKED') {
                        writeLog('[SYSTEM]', 'AeroBook Valo telah mendarat dengan aman di dok pengisian daya.');
                        writeLog('[SYSTEM]', 'Dok Magnetik terhubung. Mengisi daya baterai...', 'system');
                    }
                }, 1200);
                break;

            case 'hover':
                simState.status = 'HOVER';
                simState.altitude = 1.2;
                simLaptop.classList.add('state-hover');
                writeLog('[ENGINE]', 'Menyalakan generator micro-antigravitasi. Lepas landas vertikal...', 'system');
                setTimeout(() => {
                    if (simState.status === 'HOVER') {
                        writeLog('[SYSTEM]', 'Ketinggian stabil pada 1.2 meter. Sensor giroskop aktif.');
                    }
                }, 1200);
                break;

            case 'ascend':
                simState.status = 'ASCEND';
                simState.altitude = 2.5;
                simLaptop.classList.add('state-ascend');
                writeLog('[ENGINE]', 'Daya micro-thruster dinaikkan ke 100%...', 'system');
                setTimeout(() => {
                    if (simState.status === 'ASCEND') {
                        writeLog('[WARNING]', 'Sensor mendeteksi langit-langit ruangan. Mengunci ketinggian maksimal ruangan 2.5m.', 'warning');
                    }
                }, 1200);
                break;

            case 'follow':
                simState.status = 'FOLLOW';
                simState.altitude = 1.8;
                simLaptop.classList.add('state-follow');
                writeLog('[AI]', 'Mengaktifkan sensor kedalaman optik LiDAR...', 'ai');
                setTimeout(() => {
                    if (simState.status === 'FOLLOW') {
                        writeLog('[AI]', 'Wajah pilot terkunci. Mengikuti pergerakan mata dan mempertahankan jarak 1 meter.', 'ai');
                    }
                }, 1200);
                break;
        }

        updateHud();
    };

    // Add event listeners to controller buttons
    controlButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const action = btn.getAttribute('data-action');
            runSimulatorCommand(action);
        });
    });

    // Simulated battery loop (runs every 1.5 seconds for speedier demonstration)
    setInterval(() => {
        if (simState.status === 'DOCKED') {
            // Charging
            if (simState.battery < 100) {
                simState.battery = Math.min(100, simState.battery + 4);
                writeLog('[CHARGER]', `Daya terisi: ${Math.round(simState.battery)}%`);
                if (simState.battery === 100) {
                    writeLog('[SYSTEM]', 'Daya baterai penuh (100%). Siap untuk terbang kembali!');
                }
                updateHud();
            }
        } else {
            // Draining
            let drainRate = 1.5;
            if (simState.status === 'ASCEND') drainRate = 2.5; // consumes more power higher up
            if (simState.status === 'FOLLOW') drainRate = 2.0;  // tracking processes add load

            simState.battery = Math.max(0, simState.battery - drainRate);
            updateHud();

            if (simState.battery <= 25 && simState.battery + drainRate > 25) {
                writeLog('[WARNING]', 'Baterai di bawah 25%! Harap mendarat segera.', 'warning');
            }

            if (simState.battery <= 15 && !simState.isAutoDocking) {
                simState.isAutoDocking = true;
                writeLog('[WARNING]', 'Baterai Kritis (15%)! Protokol Keamanan Mendarat Otomatis diaktifkan!', 'warning');
                runSimulatorCommand('dock');
            }
        }

        // Reset auto docking state once fully charged or docked
        if (simState.status === 'DOCKED' && simState.battery > 30) {
            simState.isAutoDocking = false;
        }
    }, 4000); // 4 seconds interval to check and animate battery log/status


    // ==========================================================================
    // 5. Tech Specs Database & Switcher Logic
    // ==========================================================================
    const specsData = {
        standard: {
            name: "AeroBook Valo Standard",
            description: "Ideal untuk profesional kreatif, pengembang, dan penulis yang mendambakan mobilitas melayang tanpa batas.",
            cpu: "Aero X-1 Nano Octa-Core",
            ram: "16 GB Unified LPDDR6",
            storage: "512 GB PCIe 5.0 NVMe SSD",
            thruster: "Micro-Thruster Elektro-Magnetik Gen 2",
            flightTime: "Hingga 8 Jam Terbang Kontinu / 48 Jam di Meja",
            price: "Rp 28.500.000,-"
        },
        pro: {
            name: "AeroBook Valo Pro Max",
            description: "Didesain untuk performa render 3D ekstrem, pelatihan AI lokal, dan kemampuan terbang dalam segala cuaca dengan dual core antigravitasi.",
            cpu: "Aero X-2 Hyper Deca-Core",
            ram: "32 GB Unified LPDDR6",
            storage: "1 TB PCIe 5.0 NVMe SSD (8000 MB/s)",
            thruster: "Dual-Core Stabilizer Antigravitasi V3",
            flightTime: "Hingga 12 Jam Terbang Kontinu / 72 Jam di Meja",
            price: "Rp 42.900.000,-"
        }
    };

    const specBtnStandard = document.getElementById('spec-btn-standard');
    const specBtnPro = document.getElementById('spec-btn-pro');
    const specsCard = document.getElementById('specs-card');

    const specModelName = document.getElementById('spec-model-name');
    const specModelDescription = document.getElementById('spec-model-description');
    const specCpu = document.getElementById('spec-cpu');
    const specRam = document.getElementById('spec-ram');
    const specStorage = document.getElementById('spec-storage');
    const specThruster = document.getElementById('spec-thruster');
    const specFlightTime = document.getElementById('spec-flight-time');
    const specPrice = document.getElementById('spec-price');

    const switchSpecs = (model) => {
        // Toggle active tabs
        if (model === 'standard') {
            specBtnStandard.classList.add('active');
            specBtnPro.classList.remove('active');
        } else {
            specBtnPro.classList.add('active');
            specBtnStandard.classList.remove('active');
        }

        // Apply a visual fade out transition
        specsCard.style.opacity = '0.3';
        specsCard.style.transform = 'translateY(10px)';

        setTimeout(() => {
            const data = specsData[model];
            
            // Update texts
            specModelName.textContent = data.name;
            specModelDescription.textContent = data.description;
            specCpu.textContent = data.cpu;
            specRam.textContent = data.ram;
            specStorage.textContent = data.storage;
            specThruster.textContent = data.thruster;
            specFlightTime.textContent = data.flightTime;
            specPrice.textContent = data.price;

            // Apply fade back in
            specsCard.style.opacity = '1';
            specsCard.style.transform = 'translateY(0)';
        }, 300);
    };

    if (specBtnStandard) {
        specBtnStandard.addEventListener('click', () => switchSpecs('standard'));
    }
    if (specBtnPro) {
        specBtnPro.addEventListener('click', () => switchSpecs('pro'));
    }

    // Set transition styles inline to ensure smooth specs card swapping
    if (specsCard) {
        specsCard.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    }


    // ==========================================================================
    // 6. Pre-order Form Submission with Elegant Handling
    // ==========================================================================
    const subscribeForm = document.getElementById('subscribe-form');
    const formSuccess = document.getElementById('form-success');
    const successEmailPlaceholder = document.getElementById('success-email-placeholder');
    const btnResetForm = document.getElementById('btn-reset-form');
    const submitBtn = document.getElementById('submit-btn');

    if (subscribeForm) {
        subscribeForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Perform simple micro-interactions on button
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i data-lucide="loader-2" class="logo-spin"></i> Mendaftarkan...';
            if (typeof lucide !== 'undefined') lucide.createIcons();

            const emailVal = document.getElementById('form-email').value;

            // Fictional visual timeout to show premium processing
            setTimeout(() => {
                subscribeForm.style.display = 'none';
                formSuccess.style.display = 'flex';
                successEmailPlaceholder.textContent = emailVal;
                
                // reset form fields
                subscribeForm.reset();
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i data-lucide="send"></i> Amankan Slot Pra-Pesan';
                if (typeof lucide !== 'undefined') lucide.createIcons();
            }, 1500);
        });
    }

    if (btnResetForm) {
        btnResetForm.addEventListener('click', () => {
            formSuccess.style.display = 'none';
            subscribeForm.style.display = 'block';
        });
    }
});
