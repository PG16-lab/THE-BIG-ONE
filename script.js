// 1. Search Functionality
function searchFunction() {
    const inputValue = document.getElementById('searchInput').value.toLowerCase();
    const selectedCategory = document.getElementById('filterCategory')?.value || 'all';
    const cards = document.getElementsByClassName('card');

    for (let i = 0; i < cards.length; i++) {
        const name = cards[i].getAttribute('data-name') || '';
        const category = cards[i].getAttribute('data-category') || 'all';
        const matchesQuery = name.includes(inputValue);
        const matchesCategory = selectedCategory === 'all' || category === selectedCategory;
        cards[i].style.display = matchesQuery && matchesCategory ? '' : 'none';
    }
}

function applyFilters() {
    searchFunction();
}

// 2. Start Exploring Functionality
function startExploring() {
    // hide the introductory header/home area
    const header = document.querySelector('header#home');
    if (header) header.style.display = 'none';
    const exploreSection = document.getElementById('explore');
    exploreSection.style.display = 'block';
    exploreSection.scrollIntoView({ behavior: 'smooth' });
    
    // Show the search bar
    document.querySelector('.search-container').style.display = 'block';
}

// parse URL query parameters and restore state when page first loads
window.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const dev = params.get('device');
    const part = params.get('part');
    if (dev) {
        selectDevice(dev);
        if (part) {
            const p = (partsData[dev] || []).find(x => x.id === part);
            if (p) showPartDetail(p);
        }
    }
    addAIMessage('Hi, I’m Ron — your hardware assistant. Ask me anything about computer parts or builds.', 'ai');
    initBuildPlanner();
    showTipOfDay();
});

// return to initial landing state
function goHome() {
    // show landing header
    const header = document.querySelector('header#home');
    if (header) header.style.display = 'block';
    // hide explore section and any details
    const explore = document.getElementById('explore');
    if (explore) explore.style.display = 'none';
    const exploreControls = document.getElementById('exploreControls');
    if (exploreControls) exploreControls.style.display = 'none';
    const hotspotPanel = document.getElementById('hotspot-panel');
    if (hotspotPanel) hotspotPanel.style.display = 'none';
    clearCompareSelections();
    const detail = document.getElementById('part-detail');
    if (detail) detail.style.display = 'none';
    const page = document.getElementById('part-page');
    if (page) page.style.display = 'none';
    // reset search bar
    document.querySelector('.search-container').style.display = 'none';
    document.getElementById('searchInput').value = '';
    searchFunction();
    // clear history state
    history.pushState({}, '', window.location.pathname);
    // scroll back to top so header text is visible
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// quiz state and helpers
let quizQuestions = [];
let currentQuestion = 0;
let score = 0;

function startQuiz() {
    // build simple question set from partsData of currentDevice
    const parts = partsData[currentDevice] || [];
    quizQuestions = parts.map(p => ({
        question: `What is the primary use case of the ${p.name}?`,
        correct: p.useCases || '',
        options: shuffle([p.useCases || ''])
    }));
    // ensure at least one question
    if (quizQuestions.length === 0) return;
    currentQuestion = 0;
    score = 0;
    showQuizQuestion();
    document.getElementById('quiz-section').style.display = 'block';
    document.getElementById('explore').style.display = 'none';
}

function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function showQuizQuestion() {
    const q = quizQuestions[currentQuestion];
    const container = document.getElementById('quiz-content');
    container.innerHTML = `<h3>${q.question}</h3>`;
    q.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'answer';
        btn.textContent = opt;
        btn.onclick = () => answerQuiz(opt);
        container.appendChild(btn);
    });
}

function answerQuiz(choice) {
    const q = quizQuestions[currentQuestion];
    if (choice === q.correct) score++;
    currentQuestion++;
    if (currentQuestion < quizQuestions.length) {
        showQuizQuestion();
    } else {
        endQuiz();
    }
}

function endQuiz() {
    const container = document.getElementById('quiz-content');
    container.innerHTML = `<h3>Quiz complete!</h3><p>Your score: ${score} / ${quizQuestions.length}</p><button class="btn" onclick="exitQuiz()">Back</button>`;
}

function exitQuiz() {
    document.getElementById('quiz-section').style.display = 'none';
    document.getElementById('explore').style.display = 'block';
}

// helper: display chosen model in theatre-style container
function showTheaterModel(src, alt) {
    const container = document.getElementById('selected-model-container');
    // clear existing content
    container.innerHTML = '';

    const mv = document.createElement('model-viewer');
    mv.setAttribute('src', src);
    mv.setAttribute('alt', alt);
    mv.setAttribute('camera-controls', '');
    mv.setAttribute('auto-rotate', '');
    mv.id = 'selected-model';

    container.appendChild(mv);
    container.style.display = 'block';
}

// data for parts; each part may have its own 3D model and info
// parts metadata (expand as needed)
const partsData = {
    pc: [
        {
            id: 'cpu',
            category: 'CPU',
            name: 'CPU (Processor)',
            keywords: 'cpu central processing unit processor',
            modelSrc: 'models/cpu_ryzen_5_3600.glb',
            description: 'The "Brain" of the computer. It executes instructions and processes data.',
            useCases: 'Running applications, multitasking, gaming.',
            invented: '1971 (Intel 4004)',
            versions: 'Intel, AMD, ARM architectures with evolving cores and frequencies.',
            topEnd: 'Ryzen 9 7950X, Core i9-13900K (~24 cores)',
            extra: 'Latest chips exceed 5GHz and 16+ cores; energy efficiency has improved dramatically.',
            videoUrl: 'https://youtu.be/16zrEPOsIcI?si=MtG2njTyHqBnQ6hW'
        },
        {
            id: 'gpu',
            category: 'GPU',
            name: 'GPU (Graphics Card)',
            keywords: 'gpu graphics card video',
            modelSrc: 'models/gold_graphics_card.glb',
            description: 'Responsible for rendering images, video, and animations.',
            useCases: 'Gaming, 3D modelling, machine learning, video encoding.',
            invented: '1999 (NVIDIA GeForce 256)',
            versions: 'Generations: RTX 20xx, 30xx, 40xx; GTX series for budget.',
            topEnd: 'RTX 4090, Radeon RX 7900 XTX',
            extra: 'Modern GPUs support ray tracing and teraflops of performance; VRAM sizes up to 24GB.',
            videoUrl: 'https://youtu.be/h9Z4oGN89MU?si=w8Z7Hc9s-W58GJex'
        },
        {
            id: 'ram',
            category: 'RAM',
            name: 'RAM (Memory)',
            keywords: 'ram memory',
            modelSrc: 'models/crucial_8_gb_ddr4_2133_ram.glb',
            description: 'Short-term memory used by the CPU for fast data access.',
            useCases: 'Storing active program data, multitasking.',
            invented: '1960s (magnetic core RAM)',
            versions: 'DDR3, DDR4, DDR5 with increasing speed and density.',
            topEnd: '128GB DDR5 kits at 6000MHz+',
            extra: 'ECC variants for servers ensure data integrity.',
            videoUrl: 'https://youtu.be/7J7X7aZvMXQ?si=D18lxlsDPNssrc3C'
        },
        {
            id: 'motherboard',
            category: 'Motherboard',
            name: 'Motherboard',
            keywords: 'motherboard mainboard',
            modelSrc: 'models/motherboard__components.glb',
            description: 'Main circuit board that connects all components.',
            useCases: 'Houses CPU, memory, connectors for power and peripherals.',
            invented: '1970s (early PCs)',
            versions: 'ATX, MicroATX, Mini-ITX form factors.',
            topEnd: 'Premium boards with DDR5, PCIe 5.0, integrated Wi-Fi 6E.',
            extra: 'High-end boards support overclocking and multiple GPUs.',
            videoUrl: 'https://youtu.be/b2pd3Y6aBag?si=oo9idv6nmeQIp1SQ'
        },
        {
            id: 'psu',
            category: 'PSU',
            name: 'Power Supply Unit (PSU)',
            keywords: 'power supply psu',
            modelSrc: 'models/psu_power_supply_unit.glb',
            description: 'Converts AC wall power to DC for components.',
            useCases: 'Provides stable power across voltages (12V, 5V, 3.3V).',
            invented: 'Early computer era (linear PSUs)',
            versions: 'ATX, SFX, modular vs non-modular.',
            topEnd: '1000W+ platinum-rated modular units.',
            extra: 'Efficiency ratings (80+ Bronze/Gold/Platinum/Titanium).',
            videoUrl: 'https://youtu.be/ZW1wcoERoDU?si=yvW0k8r9YI6SQ7Qu'
        },
        {
            id: 'cooling',
            category: 'Cooling',
            name: 'Cooling (Fans/Heatsinks)',
            keywords: 'cooling fan heat sink',
            modelSrc: 'models/computer_cooler_pc_fan.glb',
            description: 'Dissipates heat from components to prevent overheating.',
            useCases: 'Air cooling, liquid cooling, passive heatsinks.',
            invented: 'Fan cooling since 1950s',
            versions: 'Air, liquid AIO, custom loops.',
            topEnd: '360mm radiators with RGB pumps.',
            extra: 'Proper cooling maintains performance longevity.',
            videoUrl: 'https://youtu.be/1qjFXD9ofDE?si=2wjzpVFKe3jjjSS-'
        },
        {
            id: 'storage',
            category: 'Storage',
            name: 'Storage (HDD/SSD)',
            keywords: 'hard drive hdd ssd storage',
            modelSrc: 'models/shyhalk_harddisk_keychain.glb',
            description: 'Long-term data storage device.',
            useCases: 'OS, software, files, backups.',
            invented: '1956 (IBM hard disk)',
            versions: 'HDD, SATA SSD, NVMe SSD.',
            topEnd: '4TB NVMe SSDs with 7000MB/s+ transfer rates.',
            extra: 'SSDs dramatically reduce load times compared to HDDs.',
            videoUrl: 'https://youtu.be/1vO9l1idWac?si=oj8-UipYGArQXQNz'
        }
    ],
    laptop: [
        {
            id: 'screen',
            category: 'Screen',
            name: 'Laptop Screen',
            keywords: 'laptop screen display',
            modelSrc: 'models/screen_led.glb',
            description: 'The display panel that shows visual output.',
            useCases: 'Watching videos, editing photos, UI interaction.',
            invented: 'Early 1980s passive-matrix LCDs',
            versions: 'TN, IPS, OLED, Mini-LED panels.',
            topEnd: '4K OLED with 240Hz refresh rates.',
            extra: 'Screens range from 11" to 17"; high-end models use adaptive sync.',
            videoUrl: 'https://youtu.be/yxygknX1AiE?si=LplAM04HhAobb1y4'
        },
        {
            id: 'keyboard',
            category: 'Keyboard',
            name: 'Keyboard',
            keywords: 'keyboard input',
            modelSrc: 'models/keyboard.glb',
            description: 'Input device for typing text and commands.',
            useCases: 'Typing, gaming, shortcuts.',
            invented: 'Typewriter-derived layouts in the 19th century',
            versions: 'Membrane, scissor-switch, mechanical (Cherry MX, etc.)',
            topEnd: 'RGB-mechanical keyboards with per-key actuation.',
            extra: 'Many laptops now include haptic feedback and customizable layouts.',
            videoUrl: 'https://youtu.be/qu8Qh8QGji0?si=B_K6OEOZHAwgFUir'
        },
        {
            id: 'battery',
            category: 'Battery',
            name: 'Battery',
            keywords: 'battery power',
            modelSrc: 'models/laptop_battery.glb',
            description: 'Portable power source for laptops and mobile devices.',
            useCases: 'Powering system when unplugged.',
            invented: '1800s lead-acid; lithium-ion in 1991',
            versions: 'Li-ion, Li-Polymer with varying capacities.',
            topEnd: '99Wh packs for airline compliance.',
            extra: 'Battery life depends on workload and efficiency.',
            videoUrl: 'https://youtu.be/GOR5d5IucXY?si=cbG_6yirfs9NsPqB'
        },
        {
            id: 'trackpad',
            category: 'Trackpad',
            name: 'Trackpad',
            keywords: 'trackpad touchpad input',
            modelSrc: 'models/apple_magic_track_pad.glb',
            description: 'Touch-sensitive input surface for cursor control.',
            useCases: 'Pointer movement, multi-finger gestures.',
            invented: '1988 by Apple (Newton)',
            versions: 'Capacitive, glass, multi-touch.',
            topEnd: 'Force-touch trackpads with haptic feedback.',
            extra: 'Often paired with palm rejection to avoid accidental taps.',
            videoUrl: 'https://youtu.be/dTLzx4xDFqw?si=C9bVlIpujJIeErDB'
        },
        {
            id: 'webcam',
            category: 'Webcam',
            name: 'Webcam',
            keywords: 'webcam camera video',
            modelSrc: 'models/logitech_webcam_c525.glb',
            description: 'Camera for video conferencing and recording.',
            useCases: 'Zoom/Teams calls, streaming, selfies.',
            invented: '1991 (Connectix QuickCam)',
            versions: '720p, 1080p, FaceTime HD, IR for face unlock.',
            topEnd: '4K webcams with HDR and low-light correction.',
            extra: 'Some are integrated, others are external USB devices.',
            videoUrl: 'https://youtu.be/R0Lsrv8oOOk?si=wGKn_AaowzmPGgxa'
        }
    ]
};

const aiKnowledgeBase = [...partsData.pc, ...partsData.laptop];
const hardwareTips = [
    'Tip: A balanced PC uses a strong CPU, GPU, and at least 16GB of RAM for gaming and productivity.',
    'Tip: NVMe storage is much faster than HDD and provides a noticeable boot and load time improvement.',
    'Tip: Good cooling helps maintain peak performance during long sessions.',
    'Tip: Choose a laptop with a responsive screen and efficient battery if you want long battery life.',
    'Tip: The motherboard connects every part; choose one that supports your CPU, RAM, and expansion needs.'
];
const buildCatalog = {
    cpu: [
        { id: 'intel-i3-3rd-gen', name: 'Intel Core i3-3rd Gen', description: 'Entry-level CPU for basic computing, web browsing, and light office work.' },
        { id: 'intel-i5-10th-gen', name: 'Intel Core i5-10th Gen', description: 'Mid-range CPU for productivity, streaming, and moderate gaming.' },
        { id: 'amd-ryzen-5-5600x', name: 'AMD Ryzen 5 5600X', description: 'Balanced CPU with strong single-thread and multi-thread performance for gaming and editing.' },
        { id: 'amd-ryzen-7-5800x', name: 'AMD Ryzen 7 5800X', description: 'High-end CPU for heavy multitasking and content creation.' }
    ],
    gpu: [
        { id: 'nvidia-gtx-1650', name: 'NVIDIA GTX 1650', description: 'Budget GPU for 1080p gaming, media playback, and casual use.' },
        { id: 'nvidia-rtx-3060', name: 'NVIDIA RTX 3060', description: 'Mainstream GPU for modern games at 1080p and 1440p.' },
        { id: 'amd-rx-6700-xt', name: 'AMD Radeon RX 6700 XT', description: 'Good 1440p GPU with solid performance for high-refresh gaming.' }
    ],
    ram: [
        { id: 'ddr3-8gb', name: '8GB DDR3', description: 'Older RAM standard suitable for legacy systems and light tasks.' },
        { id: 'ddr4-16gb', name: '16GB DDR4', description: 'Common modern memory amount for gaming and multitasking.' },
        { id: 'ddr5-32gb', name: '32GB DDR5', description: 'High-performance memory ideal for demanding productivity and future-proofing.' }
    ],
    storage: [
        { id: 'hdd-1tb', name: '1TB HDD', description: 'Large capacity for files and backups, but slower than SSD.' },
        { id: 'ssd-500gb', name: '500GB SATA SSD', description: 'Fast storage for OS and applications with solid performance.' },
        { id: 'nvme-1tb', name: '1TB NVMe SSD', description: 'Super-fast storage for quick boot times and fast file transfer.' }
    ]
};
let selectedCompareParts = [];
const buildSelections = {
    cpu: null,
    gpu: null,
    ram: null,
    storage: null
};

function toggleAIPanel() {
    const section = document.getElementById('ai-section');
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
        document.getElementById('aiInput')?.focus();
    }
}

function addAIMessage(text, sender) {
    const chatLog = document.getElementById('aiChatLog');
    if (!chatLog) return;
    const message = document.createElement('div');
    message.className = `ai-message ${sender}`;
    message.innerHTML = `
        <strong>${sender === 'user' ? 'You' : 'Ron'}</strong>
        <p>${text}</p>
    `;
    chatLog.appendChild(message);
    chatLog.scrollTop = chatLog.scrollHeight;
}

function aiAnswerQuestion(question) {
    const normalized = question.toLowerCase();
    if (!normalized) return 'Ask me a hardware question and I’ll help with a recommendation or explanation.';

    let bestPart = null;
    let bestScore = 0;

    aiKnowledgeBase.forEach(part => {
        let score = 0;
        const keywords = part.keywords.split(' ');
        keywords.forEach(keyword => {
            if (keyword && normalized.includes(keyword.toLowerCase())) score += 2;
        });
        if (normalized.includes(part.name.toLowerCase())) score += 3;
        if (score > bestScore) {
            bestScore = score;
            bestPart = part;
        }
    });

    if (bestPart && bestScore > 1) {
        if (normalized.includes('use case') || normalized.includes('used for')) {
            return `${bestPart.name} is most often used for ${bestPart.useCases}`;
        }
        if (normalized.includes('invent') || normalized.includes('history')) {
            return `${bestPart.name} was first introduced around ${bestPart.invented}. ${bestPart.extra || ''}`;
        }
        if (normalized.includes('top end') || normalized.includes('best') || normalized.includes('high end')) {
            return `${bestPart.name} top-end examples are ${bestPart.topEnd}.`;
        }
        return `${bestPart.name}: ${bestPart.description} ${bestPart.useCases ? 'Use cases: ' + bestPart.useCases + '.' : ''} ${bestPart.extra || ''}`;
    }

    if (normalized.includes('compare')) {
        if (normalized.includes('cpu') && normalized.includes('gpu')) {
            return 'The CPU is the computer’s general-purpose processor, while the GPU is specialized for graphics and parallel tasks like machine learning.';
        }
        if (normalized.includes('ram') && normalized.includes('storage')) {
            return 'RAM is fast short-term memory used while programs run; storage keeps files and apps long-term.';
        }
    }

    if (normalized.includes('which') && normalized.includes('best')) {
        return 'For most people, balancing a strong CPU, a capable GPU, and enough RAM offers the best performance for gaming and productivity.';
    }

    return 'I’m a hardware helper: try asking "What is a GPU?", "How does RAM work?", or "Compare CPU vs GPU."';
}

function handleAIQuery() {
    const inputEl = document.getElementById('aiInput');
    if (!inputEl) return;
    const question = inputEl.value.trim();
    if (!question) return;
    addAIMessage(question, 'user');
    inputEl.value = '';
    const response = aiAnswerQuestion(question);
    setTimeout(() => addAIMessage(response, 'ai'), 250);
}

function toggleHotspots() {
    const panel = document.getElementById('hotspot-panel');
    if (!panel) return;
    const visible = panel.style.display === 'block';
    panel.style.display = visible ? 'none' : 'block';
    if (!visible) renderHotspotButtons();
}

function renderHotspotButtons() {
    const buttons = document.getElementById('hotspotButtons');
    if (!buttons || !currentDevice) return;
    buttons.innerHTML = '';
    const parts = partsData[currentDevice] || [];
    parts.forEach(part => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hotspot-button';
        btn.textContent = part.name;
        btn.onclick = () => focusHotspot(part.id);
        buttons.appendChild(btn);
    });
}

function focusHotspot(partId) {
    const part = (partsData[currentDevice] || []).find(p => p.id === partId);
    if (!part) return;
    showPartDetail(part);
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.classList.toggle('highlighted', card.getAttribute('data-name').includes(part.keywords));
    });
}

function toggleCompareSelection(part, checked) {
    if (checked) {
        selectedCompareParts.push(part);
    } else {
        selectedCompareParts = selectedCompareParts.filter(p => p.id !== part.id);
    }
    updateCompareBar();
}

function updateCompareBar() {
    const compareBar = document.getElementById('compare-bar');
    const count = document.getElementById('compareCount');
    if (!compareBar || !count) return;
    count.textContent = String(selectedCompareParts.length);
    compareBar.style.display = selectedCompareParts.length > 0 ? 'flex' : 'none';
}

function showCompareResults() {
    const results = document.getElementById('compare-results');
    if (!results) return;
    if (selectedCompareParts.length < 2) {
        results.style.display = 'block';
        results.innerHTML = '<p>Select at least two parts to compare.</p>';
        return;
    }

    const rows = [
        ['Name', ...selectedCompareParts.map(p => p.name)],
        ['Category', ...selectedCompareParts.map(p => p.category || '-')],
        ['Use cases', ...selectedCompareParts.map(p => p.useCases || '-')],
        ['Top-end', ...selectedCompareParts.map(p => p.topEnd || '-')],
        ['Description', ...selectedCompareParts.map(p => p.description || '-')]
    ];

    let html = '<h3>Comparison</h3><table><thead><tr>';
    rows[0].forEach((cell, index) => {
        html += `<th>${cell}</th>`;
    });
    html += '</tr></thead><tbody>';

    rows.slice(1).forEach(row => {
        html += '<tr>';
        row.forEach(cell => {
            html += `<td>${cell}</td>`;
        });
        html += '</tr>';
    });
    html += '</tbody></table>';

    results.style.display = 'block';
    results.innerHTML = html;
}

function clearCompareSelections() {
    selectedCompareParts = [];
    document.querySelectorAll('.compare-checkbox').forEach(el => {
        el.checked = false;
    });
    updateCompareBar();
    const results = document.getElementById('compare-results');
    if (results) {
        results.style.display = 'none';
        results.innerHTML = '';
    }
}

function initBuildPlanner() {
    const cpuSelect = document.getElementById('buildCpu');
    const gpuSelect = document.getElementById('buildGpu');
    const ramSelect = document.getElementById('buildRam');
    const storageSelect = document.getElementById('buildStorage');
    if (!cpuSelect || !gpuSelect || !ramSelect || !storageSelect) return;

    const options = buildCatalog;

    Object.entries(options).forEach(([key, items]) => {
        const select = document.getElementById('build' + key.charAt(0).toUpperCase() + key.slice(1));
        select.innerHTML = '<option value="">Select ' + key.toUpperCase() + '</option>';
        items.forEach(item => {
            const option = document.createElement('option');
            option.value = item.id;
            option.textContent = item.name;
            select.appendChild(option);
        });
    });
}

function updateBuildSummary() {
    const cpuValue = document.getElementById('buildCpu')?.value;
    const gpuValue = document.getElementById('buildGpu')?.value;
    const ramValue = document.getElementById('buildRam')?.value;
    const storageValue = document.getElementById('buildStorage')?.value;

    buildSelections.cpu = buildCatalog.cpu.find(p => p.id === cpuValue) || null;
    buildSelections.gpu = buildCatalog.gpu.find(p => p.id === gpuValue) || null;
    buildSelections.ram = buildCatalog.ram.find(p => p.id === ramValue) || null;
    buildSelections.storage = buildCatalog.storage.find(p => p.id === storageValue) || null;

    const summary = document.getElementById('build-summary');
    if (!summary) return;
    const selected = Object.values(buildSelections).filter(Boolean);
    if (selected.length === 0) {
        summary.innerHTML = '<p>Choose at least one part to preview your build.</p>';
        return;
    }

    const performance = getPerformanceEstimates(buildSelections.gpu);
    const appPerformance = renderAppPerformance(performance);

    summary.innerHTML = `
        <h3>Your custom build summary</h3>
        <ul>
            ${selected.map(part => `<li><strong>${part.name}:</strong> ${part.description}</li>`).join('')}
        </ul>
        <p>The build is balanced for ${selected.length >= 3 ? 'general use and gaming' : 'a focused use case'}. You can add more parts to see a fuller recommendation.</p>
        ${appPerformance}
    `;
}

function getPerformanceEstimates(gpu) {
    if (!gpu) {
        return {
            office: 'Smooth and responsive for Word, Excel, browsing, and video calls.',
            valorant: 'Playability depends on your GPU, but most discrete GPUs will exceed 80 FPS at 1080p.',
            csgo: 'Most discrete GPUs will exceed 100 FPS at 1080p.',
            fortnite: 'Most discrete GPUs will deliver 80+ FPS at 1080p.',
            cyberpunk: 'Expect 30-45 FPS at 1080p medium settings on an entry-level GPU.',
            forza: 'Expect 45-60 FPS at 1080p medium settings.',
            cod: 'Expect 40-55 FPS at 1080p medium settings.'
        };
    }

    const fpsMap = {
        'nvidia-gtx-1650': {
            office: 'Instant and smooth for Word, Excel, and everyday productivity.',
            valorant: 'Around 90-110 FPS at 1080p.',
            csgo: 'Around 110-130 FPS at 1080p.',
            fortnite: 'Around 80-95 FPS at 1080p.',
            cyberpunk: 'Around 35-45 FPS at 1080p medium settings.',
            forza: 'Around 45-55 FPS at 1080p medium settings.',
            cod: 'Around 50-60 FPS at 1080p medium settings.'
        },
        'nvidia-rtx-3060': {
            office: 'Instant and smooth for Word, Excel, and professional apps.',
            valorant: 'Around 140-160 FPS at 1080p.',
            csgo: 'Around 160-180 FPS at 1080p.',
            fortnite: 'Around 120-140 FPS at 1080p.',
            cyberpunk: 'Around 70-85 FPS at 1080p high settings.',
            forza: 'Around 90-105 FPS at 1080p high settings.',
            cod: 'Around 85-100 FPS at 1080p high settings.'
        },
        'amd-rx-6700-xt': {
            office: 'Very responsive for office apps and multitasking.',
            valorant: 'Around 130-150 FPS at 1080p.',
            csgo: 'Around 150-170 FPS at 1080p.',
            fortnite: 'Around 110-130 FPS at 1080p.',
            cyberpunk: 'Around 75-90 FPS at 1080p high settings.',
            forza: 'Around 95-110 FPS at 1080p high settings.',
            cod: 'Around 90-105 FPS at 1080p high settings.'
        }
    };

    return fpsMap[gpu.id] || {
        office: 'Instant and smooth for Word, Excel, and daily productivity apps.',
        valorant: 'Playable and smooth at 1080p.',
        csgo: 'Playable with good frame rates at 1080p.',
        fortnite: 'Playable at 1080p with reasonable settings.',
        cyberpunk: 'Moderate performance at 1080p medium settings.',
        forza: 'Moderate performance at 1080p medium settings.',
        cod: 'Moderate performance at 1080p medium settings.'
    };
}

function renderAppPerformance(performance) {
    return `
        <div class="build-performance">
            <h4>Estimated application performance</h4>
            <table>
                <tbody>
                    <tr><td>Office productivity (Word, Excel)</td><td>${performance.office}</td></tr>
                    <tr><td>Valorant</td><td>${performance.valorant}</td></tr>
                    <tr><td>CS:GO</td><td>${performance.csgo}</td></tr>
                    <tr><td>Fortnite</td><td>${performance.fortnite}</td></tr>
                    <tr><td>Cyberpunk 2077</td><td>${performance.cyberpunk}</td></tr>
                    <tr><td>Forza Horizon</td><td>${performance.forza}</td></tr>
                    <tr><td>Call of Duty</td><td>${performance.cod}</td></tr>
                </tbody>
            </table>
        </div>
    `;
}

function suggestBuildFor(type) {
    const messages = {
        gaming: 'For gaming, I recommend a strong GPU and a fast CPU. Aim for a mid-to-high-end graphics card, at least 16GB of RAM, and NVMe storage for fast load times.',
        productivity: 'For productivity, choose a fast CPU, enough RAM, and reliable storage. A multi-core processor with 16GB+ RAM is ideal for editing, programming, and multitasking.',
        budget: 'For a budget-friendly setup, look for a capable CPU, 8-16GB RAM, and a solid SSD. A good balance is better than overspending on one part.'
    };
    addAIMessage(`Recommend build for ${type}.`, 'user');
    setTimeout(() => addAIMessage(messages[type] || messages.budget, 'ai'), 250);
}

function showTipOfDay() {
    const tip = hardwareTips[Math.floor(Math.random() * hardwareTips.length)];
    const tipEl = document.getElementById('aiTip');
    if (tipEl) tipEl.textContent = tip;
}

// populate parts list for a device type
function populateParts(device) {
    const listContainer = document.getElementById(device + 'List');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    const parts = partsData[device] || [];
    parts.forEach(part => {
        const card = document.createElement('div');
        card.className = 'card';
        card.setAttribute('data-name', part.keywords);
        card.setAttribute('data-category', part.category || 'all');
        card.onclick = () => showPartDetail(part);

        // embedded thumbnail model
        const mv = document.createElement('model-viewer');
        mv.setAttribute('src', part.modelSrc);
        mv.setAttribute('alt', part.name);
        mv.setAttribute('camera-controls', '');
        mv.setAttribute('auto-rotate', '');
        mv.style.width = '120px';
        mv.style.height = '120px';
        card.appendChild(mv);

        const info = document.createElement('div');
        info.innerHTML = `<h3>${part.name}</h3><p>${part.description}</p>`;
        card.appendChild(info);

        const compareWrapper = document.createElement('div');
        compareWrapper.className = 'compare-checkbox-wrapper';
        const compareCheckbox = document.createElement('input');
        compareCheckbox.type = 'checkbox';
        compareCheckbox.className = 'compare-checkbox';
        compareCheckbox.onclick = event => {
            event.stopPropagation();
            toggleCompareSelection(part, compareCheckbox.checked);
        };
        const compareLabel = document.createElement('span');
        compareLabel.textContent = 'Compare';
        compareWrapper.appendChild(compareCheckbox);
        compareWrapper.appendChild(compareLabel);
        card.appendChild(compareWrapper);

        listContainer.appendChild(card);
    });
}

function showPartDetail(part) {
    // show inline detail area below parts list
    const detail = document.getElementById('part-detail');
    const modelCont = document.getElementById('part-model-container');
    const infoCont = document.getElementById('part-info');
    if (!detail || !modelCont || !infoCont) return;
    // make sure explorer remains visible
    document.getElementById('explore').style.display = 'block';
    // hide any full-page section just in case
    const page = document.getElementById('part-page');
    if (page) page.style.display = 'none';

    // clear previous content
    modelCont.innerHTML = '';
    infoCont.innerHTML = '';

    const mv = document.createElement('model-viewer');
    mv.setAttribute('src', part.modelSrc);
    mv.setAttribute('alt', part.name);
    mv.setAttribute('camera-controls', '');
    mv.setAttribute('auto-rotate', '');
    mv.style.width = '100%';
    mv.style.height = '100%';
    modelCont.appendChild(mv);

    let infoHtml = `<h3>${part.name}</h3>`;
    if (part.description) infoHtml += `<p>${part.description}</p>`;
    if (part.useCases) infoHtml += `<p><strong>Use cases:</strong> ${part.useCases}</p>`;
    if (part.invented) infoHtml += `<p><strong>Invented:</strong> ${part.invented}</p>`;
    if (part.versions) infoHtml += `<p><strong>Versions:</strong> ${part.versions}</p>`;
    if (part.topEnd) infoHtml += `<p><strong>Top-end:</strong> ${part.topEnd}</p>`;
    if (part.extra) infoHtml += `<p>${part.extra}</p>`;
    if (part.videoUrl) {
        infoHtml += `<p><button class="btn" onclick="window.open('${part.videoUrl}','_blank')">Watch video</button></p>`;
    }
    infoCont.innerHTML = infoHtml;

    detail.style.display = 'flex';
    detail.scrollIntoView({ behavior: 'smooth' });

    // push state for the part view
    history.pushState({ device: currentDevice, part: part.id }, '', `?device=${currentDevice}&part=${part.id}`);
}


// restore state when user navigates with back/forward
window.addEventListener('popstate', event => {
    const state = event.state || {};
    if (state.device) {
        selectDevice(state.device);
    }
    if (state.part) {
        // find the part object and show it
        const part = (partsData[state.device] || []).find(p => p.id === state.part);
        if (part) showPartDetail(part);
    } else {
        // no part specified, hide inline detail if visible
        const detail = document.getElementById('part-detail');
        if (detail) detail.style.display = 'none';
    }
});

// helper: create or update floating model viewer in corner
function showFloatingModel(src, alt) {
    // retained for legacy uses; not used in theatre layout
    // remove previous if exists
    let existing = document.getElementById('floating-model');
    if (existing) {
        existing.remove();
    }

    const mv = document.createElement('model-viewer');
    mv.setAttribute('src', src);
    mv.setAttribute('alt', alt);
    mv.setAttribute('camera-controls', '');
    mv.setAttribute('auto-rotate', '');
    mv.id = 'floating-model';
    mv.classList.add('selected-model');
    document.body.appendChild(mv);
}

// allow user to choose a different device after one has been selected
function changeDevice() {
    const modelSelection = document.getElementById('model-selection');
    const partsView = document.getElementById('parts-view');
    const selectedContainer = document.getElementById('selected-model-container');
    const changeBtn = document.getElementById('change-device-container');
    const title = document.querySelector('#explore .section-title');

    // hide parts and selected view, show selection grid again
    partsView.style.display = 'none';
    selectedContainer.style.display = 'none';
    changeBtn.style.display = 'none';
    modelSelection.style.display = 'grid';
    if (title) title.style.display = 'block';
    const exploreControls = document.getElementById('exploreControls');
    const hotspotPanel = document.getElementById('hotspot-panel');
    if (exploreControls) exploreControls.style.display = 'none';
    if (hotspotPanel) hotspotPanel.style.display = 'none';
    clearCompareSelections();
    // also hide any open part detail (inline or full page) and quiz
    const detail = document.getElementById('part-detail');
    if (detail) detail.style.display = 'none';
    const page = document.getElementById('part-page');
    if (page) page.style.display = 'none';
    const quiz = document.getElementById('quiz-section');
    if (quiz) quiz.style.display = 'none';
    modelSelection.scrollIntoView({ behavior: 'smooth' });
}

// scroll carousel by number of cards
function scrollCarousel(containerId, direction) {
    const container = document.getElementById(containerId);
    if (!container) return;
    // scroll by width of one card + gap (~320px)
    const shift = container.children[0]?.offsetWidth + 20 || 300;
    container.scrollBy({ left: direction * shift, behavior: 'smooth' });
}

let currentDevice = null;

// Device Selection
function selectDevice(device) {
    currentDevice = device;
    const modelSelection = document.getElementById('model-selection');
    const partsView = document.getElementById('parts-view');
    const pcParts = document.getElementById('pc-parts');
    const laptopParts = document.getElementById('laptop-parts');
    const changeBtn = document.getElementById('change-device-container');
    const exploreControls = document.getElementById('exploreControls');
    const hotspotPanel = document.getElementById('hotspot-panel');

    // hide the selection grid once a choice is made
    modelSelection.style.display = 'none';
    partsView.style.display = 'block';
    changeBtn.style.display = 'block';
    if (exploreControls) exploreControls.style.display = 'block';
    if (hotspotPanel) hotspotPanel.style.display = 'none';
    // hide the section title since we're now in theatre mode
    const title = document.querySelector('#explore .section-title');
    if (title) title.style.display = 'none';

    if (device === 'pc') {
        pcParts.style.display = 'block';
        laptopParts.style.display = 'none';
        // populate list of pc parts
        populateParts('pc');
        applyFilters();
        renderHotspotButtons();
        // grab source of pc model and show in theatre
        const pcModel = document.getElementById('pc-model');
        showTheaterModel(pcModel.getAttribute('src'), 'Desktop PC');
    } else if (device === 'laptop') {
        pcParts.style.display = 'none';
        laptopParts.style.display = 'block';
        populateParts('laptop');
        applyFilters();
        renderHotspotButtons();
        const laptopModel = document.getElementById('laptop-model');
        showTheaterModel(laptopModel.getAttribute('src'), 'Laptop');
    }
    // hide any previous part detail
    const detail = document.getElementById('part-detail');
    if (detail) detail.style.display = 'none';

    // update history state so back/forward works
    history.pushState({ device }, '', `?device=${device}`);
}

// navigate back from a part detail to the parts list
function returnToExplore() {
    const detail = document.getElementById('part-detail');
    if (detail) detail.style.display = 'none';
    const explore = document.getElementById('explore');
    if (explore) explore.style.display = 'block';
    // clear URL query parameters
    history.pushState({}, '', window.location.pathname);
}