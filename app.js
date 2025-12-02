// --- 1. CONFIGURATION DATA ---
const TECHNIQUES = [
    {
        id: 'box',
        title: 'Box Breathing',
        sub: 'Navy SEAL Technique',
        description: 'Inhale, hold, exhale, and hold for equal duration. Effective for high-stress situations.',
        color: '#22d3ee', // Cyan
        phases: [
            { label: 'Inhale', duration: 4000, scale: 1.5 },
            { label: 'Hold', duration: 4000, scale: 1.5 },
            { label: 'Exhale', duration: 4000, scale: 1.0 },
            { label: 'Hold', duration: 4000, scale: 1.0 }
        ]
    },
    {
        id: '478',
        title: '4-7-8 Breathing',
        sub: 'Relaxation & Sleep',
        description: 'A natural tranquilizer for the nervous system. Helps you fall asleep faster.',
        color: '#34d399', // Emerald
        phases: [
            { label: 'Inhale', duration: 4000, scale: 1.5 },
            { label: 'Hold', duration: 7000, scale: 1.5 },
            { label: 'Exhale', duration: 8000, scale: 1.0 }
        ]
    }
];

// --- 2. APP LOGIC ---

class BreathApp {
    constructor() {
        // State
        this.currentTechnique = null;
        this.timerId = null;
        this.stats = { breaths: 0, minutes: 0 };
        
        // DOM Elements
        this.dashboardView = document.getElementById('dashboard-view');
        this.sessionView = document.getElementById('session-view');
        this.statsFooter = document.getElementById('stats-footer');
        this.circleElement = document.getElementById('breathing-circle');
        this.phaseTextElement = document.getElementById('phase-text');
        this.sessionTitle = document.getElementById('session-title');
        
        // Initialize
        this.loadStats();
        this.renderDashboard();
        this.renderStats();
        
        // Event Listeners
        document.getElementById('exit-btn').addEventListener('click', () => this.endSession());
    }

    loadStats() {
        const saved = localStorage.getItem('breathBellyStats');
        if (saved) {
            this.stats = JSON.parse(saved);
        }
    }

    saveStats() {
        localStorage.setItem('breathBellyStats', JSON.stringify(this.stats));
        this.renderStats();
    }

    updateStats(cycleDuration) {
        this.stats.breaths += 1;
        // Convert ms to minutes
        this.stats.minutes += (cycleDuration / 60000);
        this.saveStats();
    }

    renderDashboard() {
        const grid = document.getElementById('techniques-grid');
        grid.innerHTML = ''; 

        TECHNIQUES.forEach(tech => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <h3 style="color: ${tech.color}">${tech.title}</h3>
                <div class="sub">${tech.sub}</div>
                <p>${tech.description}</p>
            `;
            // Add click listener to start specific technique
            card.addEventListener('click', () => this.startSession(tech));
            grid.appendChild(card);
        });
    }

    renderStats() {
        document.getElementById('stat-breaths').innerText = this.stats.breaths;
        document.getElementById('stat-minutes').innerText = this.stats.minutes.toFixed(1);
    }

    // --- SESSION CONTROL ---

    startSession(tech) {
        this.currentTechnique = tech;
        
        // 1. Toggle Views
        this.dashboardView.classList.add('hidden');
        this.statsFooter.classList.add('hidden');
        this.sessionView.classList.remove('hidden');
        
        // 2. Setup Session UI
        this.sessionTitle.innerText = tech.title;
        this.circleElement.style.backgroundColor = tech.color;
        
        // 3. Start Loop
        this.runPhase(0);
    }

    endSession() {
        // 1. Clear Timer
        if (this.timerId) clearTimeout(this.timerId);
        
        // 2. Toggle Views
        this.sessionView.classList.add('hidden');
        this.dashboardView.classList.remove('hidden');
        this.statsFooter.classList.remove('hidden');
        
        // 3. Reset
        this.currentTechnique = null;
        this.circleElement.style.transform = 'scale(1)';
        this.phaseTextElement.innerText = 'Ready';
    }

    runPhase(index) {
        if (!this.currentTechnique) return;

        const phases = this.currentTechnique.phases;
        const currentPhase = phases[index];

        // --- ANIMATION SYNC ---
        
        // Update Text
        this.phaseTextElement.innerText = currentPhase.label;
        
        // Apply CSS styles for animation
        // We set the duration dynamically to match the phase time
        this.circleElement.style.transitionDuration = `${currentPhase.duration}ms`;
        this.circleElement.style.transform = `scale(${currentPhase.scale})`;
        
        // Schedule next phase
        this.timerId = setTimeout(() => {
            const nextIndex = (index + 1) % phases.length;

            // If we wrapped back to 0, a full breath cycle is done
            if (nextIndex === 0) {
                const totalCycleTime = phases.reduce((acc, curr) => acc + curr.duration, 0);
                this.updateStats(totalCycleTime);
            }

            this.runPhase(nextIndex);
        }, currentPhase.duration);
    }
}

// Start the app when the page loads
window.addEventListener('DOMContentLoaded', () => {
    new BreathApp();
});