// ==========================================================================
// CONFIGURATION & GLOBAL STATE
// ==========================================================================
const state = {
    selectedAgent: 'writing', // 'writing' | 'art'
    mode: 'demo',             // 'demo' | 'live'
    apiKey: '',
    uploadedImageBase64: null,
    uploadedImageMime: null,
    isProcessing: false
};

// Available Agent Profiles
const agents = {
    writing: {
        name: 'Aether',
        role: 'Creative Writing Coach',
        avatarClass: 'avatar-writing-theme',
        avatarIcon: 'fa-pen-nib',
        accentColor: '#00f0ff',
        glowColor: 'rgba(0, 240, 255, 0.25)',
        thoughts: [
            "Initializing Aether Agent context...",
            "Ingesting text corpus and calculating character vectors...",
            "Analyzing sentence lengths and syntactic cadence...",
            "Measuring lexical diversity and vocabulary complexity...",
            "Scanning narrative progression and structural flow...",
            "Evaluating semantic depth and emotional resonance...",
            "Synthesizing stylistic improvements and strengths..."
        ]
    },
    art: {
        name: 'Vesper',
        role: 'Fine Art Critic',
        avatarClass: 'avatar-art-theme',
        avatarIcon: 'fa-palette',
        accentColor: '#ff007b',
        glowColor: 'rgba(255, 0, 123, 0.25)',
        thoughts: [
            "Initializing Vesper Agent context...",
            "Ingesting image binary matrix and verifying dimensions...",
            "Analyzing canvas spatial hierarchy and composition grids...",
            "Evaluating color palette saturation and chromatic harmony...",
            "Inspecting local contrast boundaries and line clarity...",
            "Evaluating conceptual expression and stylistic uniqueness...",
            "Synthesizing formal aesthetic critique..."
        ]
    }
};

// ==========================================================================
// INITIALIZATION & DOM SELECTION
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
    initEventListeners();
    updateThemeStyles();
});

// Cache DOM Elements
const els = {
    body: document.body,
    agentWriting: document.getElementById('agent-writing'),
    agentArt: document.getElementById('agent-art'),
    inputWritingContainer: document.getElementById('input-writing-container'),
    inputArtContainer: document.getElementById('input-art-container'),
    writingText: document.getElementById('writing-text'),
    charCounter: document.getElementById('char-counter'),
    
    // Art Upload Elements
    dropZone: document.getElementById('drop-zone'),
    artFileInput: document.getElementById('art-file-input'),
    previewContainer: document.getElementById('preview-container'),
    artworkPreview: document.getElementById('artwork-preview'),
    removeImgBtn: document.getElementById('remove-img-btn'),
    dropZonePrompt: document.getElementById('drop-zone-prompt'),
    
    // Submit
    submitBtn: document.getElementById('submit-critique-btn'),
    
    // Views
    inputView: document.getElementById('input-view'),
    loadingView: document.getElementById('loading-view'),
    resultsView: document.getElementById('results-view'),
    
    // Loading Screen Elements
    loadingAgentIcon: document.getElementById('loading-agent-icon'),
    thoughtLog: document.getElementById('thought-log-lines'),
    
    // Results Elements
    resultsAgentAvatar: document.getElementById('results-agent-avatar'),
    critiqueAgentName: document.getElementById('critique-agent-name'),
    critiqueAgentRole: document.getElementById('critique-agent-role'),
    scoreMeter: document.getElementById('score-meter-circle'),
    scoreVal: document.getElementById('score-val'),
    ratingBadge: document.getElementById('rating-badge-txt'),
    timestampVal: document.getElementById('timestamp-val'),
    metricsContainer: document.getElementById('metrics-bars-container'),
    critiqueSummaryText: document.getElementById('critique-summary-text'),
    critiqueDetailsText: document.getElementById('critique-details-text'),
    strengthsList: document.getElementById('strengths-list'),
    improvementsList: document.getElementById('improvements-list'),
    restartBtn: document.getElementById('restart-btn'),
    resultTabs: document.querySelectorAll('.result-tab'),
    tabContents: document.querySelectorAll('.tab-content'),
    
    // Settings elements
    settingsBtn: document.getElementById('settings-btn'),
    settingsModal: document.getElementById('settings-modal'),
    closeSettingsBtn: document.getElementById('close-settings-btn'),
    saveSettingsBtn: document.getElementById('save-settings-btn'),
    modeDemo: document.getElementById('mode-demo'),
    modeLive: document.getElementById('mode-live'),
    modeDesc: document.getElementById('mode-desc-text'),
    apiKeyGroup: document.getElementById('api-key-group'),
    apiKeyInput: document.getElementById('api-key-input'),
    toggleKeyVisibility: document.getElementById('toggle-key-visibility'),
    
    // Toast
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toast-message')
};

// ==========================================================================
// EVENT LISTENERS & NAVIGATION
// ==========================================================================
function initEventListeners() {
    // Agent selection
    els.agentWriting.addEventListener('click', () => setAgent('writing'));
    els.agentArt.addEventListener('click', () => setAgent('art'));

    // Text area character counter
    els.writingText.addEventListener('input', updateCharCounter);

    // Image Upload Events
    els.dropZone.addEventListener('click', () => els.artFileInput.click());
    els.dropZone.addEventListener('dragover', handleDragOver);
    els.dropZone.addEventListener('dragleave', handleDragLeave);
    els.dropZone.addEventListener('drop', handleDrop);
    els.artFileInput.addEventListener('change', handleFileSelect);
    els.removeImgBtn.addEventListener('click', handleRemoveImage);

    // Submit actions
    els.submitBtn.addEventListener('click', handleCritiqueSubmission);
    els.restartBtn.addEventListener('click', resetToInputScreen);

    // Settings modal events
    els.settingsBtn.addEventListener('click', openSettings);
    els.closeSettingsBtn.addEventListener('click', closeSettings);
    els.saveSettingsBtn.addEventListener('click', saveSettings);
    els.modeDemo.addEventListener('click', () => setMode('demo'));
    els.modeLive.addEventListener('click', () => setMode('live'));
    els.toggleKeyVisibility.addEventListener('click', toggleApiKeyVisibility);
    
    // Close settings on outside click
    window.addEventListener('click', (e) => {
        if (e.target === els.settingsModal) closeSettings();
    });

    // Results Tab switching
    els.resultTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            const targetId = tab.getAttribute('data-target');
            
            // Deactivate all tabs & contents
            els.resultTabs.forEach(t => t.classList.remove('active'));
            els.tabContents.forEach(c => c.classList.remove('active'));
            
            // Activate current tab & content
            tab.classList.add('active');
            document.getElementById(targetId).classList.add('active');
        });
    });
}

// Update Active Theme Colors dynamically
function updateThemeStyles() {
    const agent = agents[state.selectedAgent];
    document.documentElement.style.setProperty('--theme-accent', agent.accentColor);
    document.documentElement.style.setProperty('--theme-glow', agent.glowColor);
    
    // Change brain scanner color
    if (state.selectedAgent === 'writing') {
        els.submitBtn.innerHTML = `<i class="fa-solid fa-brain"></i> Initialize Writing Agent`;
    } else {
        els.submitBtn.innerHTML = `<i class="fa-solid fa-brain"></i> Initialize Art Critic Agent`;
    }
}

// Switch between Writing and Art Coach
function setAgent(agentKey) {
    if (state.isProcessing) return;
    state.selectedAgent = agentKey;
    
    // Toggle active state in UI
    if (agentKey === 'writing') {
        els.agentWriting.classList.add('active');
        els.agentArt.classList.remove('active');
        els.inputWritingContainer.classList.add('active');
        els.inputArtContainer.classList.remove('active');
    } else {
        els.agentWriting.classList.remove('active');
        els.agentArt.classList.add('active');
        els.inputWritingContainer.classList.remove('active');
        els.inputArtContainer.classList.add('active');
    }
    
    updateThemeStyles();
}

// Update writing char count
function updateCharCounter() {
    const count = els.writingText.value.length;
    els.charCounter.textContent = `${count.toLocaleString()} / 8,000 characters`;
}

// ==========================================================================
// FILE UPLOAD HANDLERS
// ==========================================================================
function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    els.dropZone.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    els.dropZone.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    els.dropZone.classList.remove('dragover');
    
    const dt = e.dataTransfer;
    const files = dt.files;
    
    if (files.length > 0) {
        processUploadedFile(files[0]);
    }
}

function handleFileSelect(e) {
    const files = e.target.files;
    if (files.length > 0) {
        processUploadedFile(files[0]);
    }
}

function processUploadedFile(file) {
    // Validate file type
    if (!file.type.startsWith('image/')) {
        showToast('Please upload an image file (PNG, JPG, WEBP).');
        return;
    }
    
    // Validate size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        showToast('File size must be under 10MB.');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        const base64Data = e.target.result;
        state.uploadedImageBase64 = base64Data.split(',')[1]; // Strip base64 headers
        state.uploadedImageMime = file.type;
        
        // Show Image Preview
        els.artworkPreview.src = base64Data;
        els.dropZonePrompt.classList.add('hidden');
        els.previewContainer.classList.remove('hidden');
    };
    reader.onerror = () => {
        showToast('Failed to read image file.');
    };
    reader.readAsDataURL(file);
}

function handleRemoveImage(e) {
    e.preventDefault();
    e.stopPropagation(); // prevent opening file dialog
    
    state.uploadedImageBase64 = null;
    state.uploadedImageMime = null;
    els.artFileInput.value = '';
    els.artworkPreview.src = '';
    els.previewContainer.classList.add('hidden');
    els.dropZonePrompt.classList.remove('hidden');
}

// ==========================================================================
// SETTINGS MODAL CONTROLS
// ==========================================================================
function openSettings() {
    els.settingsModal.classList.add('active');
}

function closeSettings() {
    els.settingsModal.classList.remove('active');
}

function setMode(modeKey) {
    state.mode = modeKey;
    
    if (modeKey === 'demo') {
        els.modeDemo.classList.add('active');
        els.modeLive.classList.remove('active');
        els.apiKeyGroup.classList.add('hidden');
        els.modeDesc.innerHTML = `Currently in <strong>Demo Mode</strong>. The agent uses local mock reasoning logic to simulate evaluations instantly. Perfect for exploring the app.`;
    } else {
        els.modeDemo.classList.remove('active');
        els.modeLive.classList.add('active');
        els.apiKeyGroup.classList.remove('hidden');
        els.modeDesc.innerHTML = `Currently in <strong>Live Mode</strong>. The agent connects directly to the Google Gemini API to analyze your creative writing or visual art in real time.`;
    }
}

function toggleApiKeyVisibility() {
    const type = els.apiKeyInput.type === 'password' ? 'text' : 'password';
    els.apiKeyInput.type = type;
    
    const icon = els.toggleKeyVisibility.querySelector('i');
    if (type === 'password') {
        icon.className = 'fa-solid fa-eye';
    } else {
        icon.className = 'fa-solid fa-eye-slash';
    }
}

function saveSettings() {
    const keyVal = els.apiKeyInput.value.trim();
    
    if (state.mode === 'live' && !keyVal) {
        showToast('Please enter a Gemini API Key to enable Live Mode.');
        return;
    }
    
    state.apiKey = keyVal;
    localStorage.setItem('auracritic_api_key', keyVal);
    localStorage.setItem('auracritic_mode', state.mode);
    
    closeSettings();
    showToast('Configuration saved.');
}

function loadSettings() {
    const savedKey = localStorage.getItem('auracritic_api_key') || '';
    const savedMode = localStorage.getItem('auracritic_mode') || 'demo';
    
    state.apiKey = savedKey;
    els.apiKeyInput.value = savedKey;
    
    setMode(savedMode);
}

// ==========================================================================
// TOAST NOTIFICATIONS
// ==========================================================================
let toastTimeout;
function showToast(message) {
    clearTimeout(toastTimeout);
    els.toastMessage.textContent = message;
    els.toast.classList.remove('hidden');
    
    toastTimeout = setTimeout(() => {
        els.toast.classList.add('hidden');
    }, 3500);
}

// ==========================================================================
// AGENT INGESTION & LOADING SIMULATION
// ==========================================================================
function handleCritiqueSubmission() {
    // Check validation based on selected agent
    if (state.selectedAgent === 'writing') {
        const textVal = els.writingText.value.trim();
        const words = textVal ? textVal.split(/\s+/).length : 0;
        
        if (words < 10) {
            showToast('Please write or paste at least 10 words for a critique.');
            return;
        }
    } else {
        if (!state.uploadedImageBase64) {
            showToast('Please upload an artwork image.');
            return;
        }
    }

    state.isProcessing = true;
    
    // Switch to Loading View
    els.inputView.classList.remove('active');
    els.loadingView.classList.add('active');
    
    // Style loading icon matching agent
    const agent = agents[state.selectedAgent];
    els.loadingAgentIcon.innerHTML = `<i class="fa-solid ${agent.avatarIcon}"></i>`;
    
    // Reset thought log and start streaming logs
    els.thoughtLog.innerHTML = '';
    streamThoughtLog(agent.thoughts, 0, () => {
        // Log finished, trigger critique API call
        if (state.mode === 'live') {
            fetchLiveCritique();
        } else {
            fetchMockCritique();
        }
    });
}

function streamThoughtLog(thoughtArray, index, onComplete) {
    if (index >= thoughtArray.length) {
        setTimeout(onComplete, 800);
        return;
    }
    
    const line = document.createElement('div');
    line.className = 'thought-line';
    line.innerHTML = `<span class="bullet">&gt;</span> <span class="text">${thoughtArray[index]}</span>`;
    els.thoughtLog.appendChild(line);
    
    // Scroll thought container to bottom
    els.thoughtLog.scrollTop = els.thoughtLog.scrollHeight;
    
    // Schedule next log line
    const delay = Math.random() * 400 + 400; // between 400ms and 800ms
    setTimeout(() => {
        streamThoughtLog(thoughtArray, index + 1, onComplete);
    }, delay);
}

// ==========================================================================
// CRITIQUE ENGINES (MOCK & LIVE)
// ==========================================================================

function fetchMockCritique() {
    let mockResponse;
    
    if (state.selectedAgent === 'writing') {
        const textInput = els.writingText.value.trim();
        const wordCount = textInput.split(/\s+/).length;
        const lowercaseText = textInput.toLowerCase();
        
        // Customizing mock review slightly based on content keywords
        let genre = 'Creative Prose';
        if (lowercaseText.includes('love') || lowercaseText.includes('heart') || lowercaseText.includes('moon') || lowercaseText.includes('darkness')) {
            genre = 'Expressive Poetry';
        } else if (lowercaseText.includes('function') || lowercaseText.includes('const') || lowercaseText.includes('class') || lowercaseText.includes('import')) {
            genre = 'Technical/Software Documentation';
        } else if (lowercaseText.includes('once upon a time') || lowercaseText.includes('said') || lowercaseText.includes('suddenly')) {
            genre = 'Narrative Storytelling';
        }

        mockResponse = getMockWritingCritique(genre, wordCount);
    } else {
        // Art Critique mock
        mockResponse = getMockArtCritique();
    }
    
    // Add brief timeout to look realistic, then render
    setTimeout(() => {
        renderCritiqueResults(mockResponse);
    }, 600);
}

async function fetchLiveCritique() {
    if (!state.apiKey) {
        state.isProcessing = false;
        els.loadingView.classList.remove('active');
        els.inputView.classList.add('active');
        showToast('API Key missing. Enter key in Configurations.');
        openSettings();
        return;
    }

    try {
        const agent = agents[state.selectedAgent];
        const isArt = state.selectedAgent === 'art';
        
        // Define prompts
        const systemPrompt = isArt 
            ? `You are Vesper, an academic Fine Art Critic. Analyze the uploaded image. Be objective, thorough, encouraging, and critical. You must evaluate the artwork across four dimensions: Composition, Color Theory, Technical Execution, and Originality. Provide score ratings between 1 and 10.`
            : `You are Aether, a creative writing professor and editing coach. Critique the submitted text. Evaluate four dimensions: Structural Integrity, Style & Tone, Lexical Variety, and Emotional Impact. Provide score ratings between 1 and 10.`;
            
        const userPrompt = isArt
            ? `Evaluate this artwork. You must respond with a JSON object. The JSON schema must match:
            {
               "score": 8.4, // float overall rating from 1.0 to 10.0
               "grade": "B+", // letter grade (A+, A, A-, B+, etc.)
               "badge": "COMPOSITIONAL STRENGTH", // 2-3 word highlight badge
               "metrics": [
                  {"label": "Composition", "score": 8.0},
                  {"label": "Color Harmony", "score": 9.0},
                  {"label": "Technical Execution", "score": 7.5},
                  {"label": "Originality", "score": 8.5}
               ],
               "summary": "Short executive summary paragraph summarizing the visual art critique.",
               "details": "Detailed, formal art analysis paragraph expanding on the technique, textures, themes, and focal points.",
               "strengths": [
                  "Bullet point 1 detailing a key visual strength.",
                  "Bullet point 2 detailing another key visual strength."
               ],
               "improvements": [
                  "Actionable improvement step 1 for how the artist can rework composition or values.",
                  "Actionable improvement step 2 for technique refinement."
               ]
            }`
            : `Critique the following text: 
            ---
            ${els.writingText.value}
            ---
            You must respond with a JSON object. The JSON schema must match:
            {
               "score": 7.8, // float overall rating from 1.0 to 10.0
               "grade": "B", 
               "badge": "ELEGANT VOICE", // 2-3 word highlight
               "metrics": [
                  {"label": "Structure & Flow", "score": 7.0},
                  {"label": "Style & Voice", "score": 8.5},
                  {"label": "Lexical Diversity", "score": 7.5},
                  {"label": "Emotional Impact", "score": 8.0}
               ],
               "summary": "Short paragraph summarizing the critique of the writing.",
               "details": "Detailed critical paragraph evaluating narrative voice, structural flaws, grammar/rhythm, and word choice.",
               "strengths": [
                  "Key strength 1 (e.g. usage of active verbs, emotional resonance).",
                  "Key strength 2."
               ],
               "improvements": [
                  "Improvement 1 (e.g. reduce reliance on clichés, vary sentence structures).",
                  "Improvement 2."
               ]
            }`;

        // Build Gemini API payload
        const apiURL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${state.apiKey}`;
        
        const contentParts = [];
        
        // Add image if art agent
        if (isArt) {
            contentParts.push({
                inlineData: {
                    mimeType: state.uploadedImageMime,
                    data: state.uploadedImageBase64
                }
            });
        }
        
        // Add text instructions
        contentParts.push({ text: `${systemPrompt}\n\n${userPrompt}` });

        const payload = {
            contents: [{ parts: contentParts }],
            generationConfig: {
                responseMimeType: "application/json"
            }
        };

        const response = await fetch(apiURL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error?.message || `HTTP ${response.status}`);
        }

        const data = await response.json();
        const rawJsonText = data.candidates[0].content.parts[0].text;
        const parsedCritique = JSON.parse(rawJsonText.trim());
        
        renderCritiqueResults(parsedCritique);

    } catch (err) {
        console.error(err);
        state.isProcessing = false;
        els.loadingView.classList.remove('active');
        els.inputView.classList.add('active');
        showToast(`Gemini API Error: ${err.message}. Defaulting to mock critique.`);
        fetchMockCritique(); // Fallback to mock on error so user experience isn't broken
    }
}

// ==========================================================================
// RESULTS RENDERING
// ==========================================================================
function renderCritiqueResults(critiqueData) {
    state.isProcessing = false;
    
    // Switch Views
    els.loadingView.classList.remove('active');
    els.resultsView.classList.add('active');
    
    // Bind Agent header details
    const agent = agents[state.selectedAgent];
    els.critiqueAgentName.textContent = agent.name;
    els.critiqueAgentRole.textContent = agent.role;
    els.resultsAgentAvatar.className = `agent-critique-avatar ${agent.avatarClass}`;
    els.resultsAgentAvatar.innerHTML = `<i class="fa-solid ${agent.avatarIcon}"></i>`;
    
    // Timestamp
    const now = new Date();
    els.timestampVal.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ` (${now.toLocaleDateString()})`;
    
    // Configure score circle
    const score = critiqueData.score || 7.0;
    els.scoreVal.textContent = score.toFixed(1);
    els.ratingBadge.textContent = critiqueData.badge || critiqueData.grade || "CRITIQUED";
    
    // Circle stroke math (r=42, circumference ~ 263.89)
    const radius = 42;
    const circ = 2 * Math.PI * radius;
    const offset = circ - (score / 10) * circ;
    
    // Set circle values after brief delay to animate growth
    els.scoreMeter.style.strokeDasharray = `${circ}`;
    els.scoreMeter.style.strokeDashoffset = `${circ}`;
    setTimeout(() => {
        els.scoreMeter.style.strokeDashoffset = `${offset}`;
    }, 100);
    
    // Populating metrics progress bars
    els.metricsContainer.innerHTML = '';
    const metrics = critiqueData.metrics || [];
    metrics.forEach(m => {
        const item = document.createElement('div');
        item.className = 'metric-item';
        item.innerHTML = `
            <div class="metric-info">
                <span class="metric-label">${m.label}</span>
                <span class="metric-value">${m.score.toFixed(1)}/10</span>
            </div>
            <div class="metric-progress-bg">
                <div class="metric-progress-fill metric-fill-theme" style="width: 0%"></div>
            </div>
        `;
        els.metricsContainer.appendChild(item);
        
        // Trigger fill animation
        setTimeout(() => {
            item.querySelector('.metric-progress-fill').style.width = `${m.score * 10}%`;
        }, 150);
    });
    
    // Bind Critique Text segments
    els.critiqueSummaryText.textContent = critiqueData.summary || "No executive summary available.";
    els.critiqueDetailsText.textContent = critiqueData.details || "No detailed review available.";
    
    // Populate Strengths list
    els.strengthsList.innerHTML = '';
    const strengths = critiqueData.strengths || [];
    if (strengths.length === 0) strengths.push("Aesthetic focus and dedication to completion.");
    strengths.forEach(str => {
        const li = document.createElement('li');
        li.textContent = str;
        els.strengthsList.appendChild(li);
    });
    
    // Populate Improvements list
    els.improvementsList.innerHTML = '';
    const improvements = critiqueData.improvements || [];
    if (improvements.length === 0) improvements.push("Ensure consistent practice and iteration across complex textures.");
    improvements.forEach(imp => {
        const li = document.createElement('li');
        li.textContent = imp;
        els.improvementsList.appendChild(li);
    });

    // Reset tabs back to first panel
    els.resultTabs.forEach(t => t.classList.remove('active'));
    els.tabContents.forEach(c => c.classList.remove('active'));
    els.resultTabs[0].classList.add('active');
    els.tabContents[0].classList.add('active');
}

function resetToInputScreen() {
    if (state.isProcessing) return;
    
    // Clear inputs (or keep them for revisions)
    els.writingText.value = '';
    updateCharCounter();
    handleRemoveImage({ preventDefault: () => {}, stopPropagation: () => {} });
    
    // Swap panels
    els.resultsView.classList.remove('active');
    els.inputView.classList.add('active');
}

// ==========================================================================
// MOCK DATABASES & GENERATORS
// ==========================================================================

function getMockWritingCritique(genre, wordCount) {
    const grades = ["B", "B+", "A-", "A", "A+"];
    const grade = grades[Math.floor(Math.random() * grades.length)];
    
    let baseScore = 7.5;
    if (grade === "B") baseScore = 7.3 + Math.random() * 0.3;
    else if (grade === "B+") baseScore = 7.7 + Math.random() * 0.3;
    else if (grade === "A-") baseScore = 8.1 + Math.random() * 0.3;
    else if (grade === "A") baseScore = 8.5 + Math.random() * 0.4;
    else if (grade === "A+") baseScore = 9.2 + Math.random() * 0.7;

    const badges = {
        "B": "SOLID FOUNDATION",
        "B+": "ELEGANT VOICE",
        "A-": "NARRATIVE FLAIR",
        "A": "STYLIZED CADENCE",
        "A+": "MASTERFUL PROSE"
    };

    const structureScore = baseScore + (Math.random() - 0.5);
    const styleScore = baseScore + (Math.random() - 0.5) + 0.3;
    const lexicalScore = baseScore + (Math.random() - 0.5) - 0.2;
    const impactScore = baseScore + (Math.random() - 0.5) + 0.1;

    const limitVal = (val) => Math.min(10, Math.max(1, val));

    // Dynamic critique based on length
    let lengthComment = "This piece is brief but packs immediate punch.";
    if (wordCount > 300) {
        lengthComment = `At ${wordCount} words, this composition establishes a comfortable pace and introduces detailed thematic elements.`;
    } else if (wordCount > 100) {
        lengthComment = `Spanning ${wordCount} words, the piece maintains a concise rhythm but has room to build deeper descriptive layers.`;
    }

    return {
        score: limitVal(baseScore),
        grade: grade,
        badge: badges[grade],
        metrics: [
            { label: "Structure & Flow", score: limitVal(structureScore) },
            { label: "Style & Voice", score: limitVal(styleScore) },
            { label: "Lexical Diversity", score: limitVal(lexicalScore) },
            { label: "Emotional Impact", score: limitVal(impactScore) }
        ],
        summary: `Aether's Verdict: Classified as ${genre}. ${lengthComment} The text showcases a strong intuitive voice, though minor pacing irregularities or repetitive sentence structures slightly drag down the overall momentum.`,
        details: `Looking closer at the syntax, your writing demonstrates a solid command of imagery. The transitions between ideas are generally smooth, but there's a tendency to rely on passive voice or similar length sentences, which reduces the energetic pulse of the prose. The emotional impact is strongest in the midpoint, where your word choices become more precise and evocative.`,
        strengths: [
            "Distinct and engaging tone that immediately hooks the reader's interest.",
            "Strong imagery that invokes sensory responses rather than simple statements.",
            "Clear vocabulary choice with minimal filler words."
        ],
        improvements: [
            "Vary sentence lengths to introduce rhythmic variance (combine short punchy sentences with compound ones).",
            "Rewrite passive sentences into active ones to speed up the narrative pacing.",
            "Strengthen the conclusion by reinforcing the central theme or emotional hook of the text."
        ]
    };
}

function getMockArtCritique() {
    const grades = ["B+", "A-", "A", "A+"];
    const grade = grades[Math.floor(Math.random() * grades.length)];
    
    let baseScore = 8.0;
    if (grade === "B+") baseScore = 7.8 + Math.random() * 0.3;
    else if (grade === "A-") baseScore = 8.2 + Math.random() * 0.3;
    else if (grade === "A") baseScore = 8.6 + Math.random() * 0.4;
    else if (grade === "A+") baseScore = 9.3 + Math.random() * 0.6;

    const badges = {
        "B+": "EXPRESSIVE VALUES",
        "A-": "DYNAMIC CONTRAST",
        "A": "HARMONIOUS COLOR",
        "A+": "EXCEPTIONAL FORM"
    };

    const compScore = baseScore + (Math.random() - 0.5) - 0.1;
    const colorScore = baseScore + (Math.random() - 0.5) + 0.2;
    const techScore = baseScore + (Math.random() - 0.5) - 0.3;
    const origScore = baseScore + (Math.random() - 0.5) + 0.2;

    const limitVal = (val) => Math.min(10, Math.max(1, val));

    return {
        score: limitVal(baseScore),
        grade: grade,
        badge: badges[grade],
        metrics: [
            { label: "Composition", score: limitVal(compScore) },
            { label: "Color Harmony", score: limitVal(colorScore) },
            { label: "Technical Execution", score: limitVal(techScore) },
            { label: "Originality", score: limitVal(origScore) }
        ],
        summary: `Vesper's Verdict: Your uploaded artwork displays a striking aesthetic presence. The compositional weight leans comfortably toward the focal subject, showing an understanding of balance and visual hierarchy.`,
        details: `The piece shows remarkable strength in handling highlights and deep contrast values. The color choices work together to set a specific mood, showing restraint rather than overwhelming saturation. While the shapes are strongly defined, some of the edge treatments and boundary textures could benefit from more deliberate transitions to emphasize depth.`,
        strengths: [
            "Excellent understanding of light values, resulting in dynamic highlights that guide the eye.",
            "Cohesive and deliberate color scheme that establishes an immediate emotional atmosphere.",
            "Confident line execution and overall weight balance across the canvas grid."
        ],
        improvements: [
            "Use softer shading and radial transitions at background borders to create a greater sense of atmospheric depth.",
            "Refine fine detail elements near the primary focal point to draw sharper attention.",
            "Experiment with asymmetric compositions to break away from traditional centring and increase visual energy."
        ]
    };
}
