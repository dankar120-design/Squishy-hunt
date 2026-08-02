// APP.JS - Main Game Controller, State Machine, LocalStorage & Safari Lifecycle

class SquishyHuntApp {
  constructor() {
    this.currentHuntId = 'hunt_1';
    this.teamName = 'Squishy Squad';
    this.huntsData = [];
    this.currentLevelIndex = 0; // 0-indexed
    this.progress = { currentLevel: 1, unlockedLevels: [], completed: false };

    const urlParams = new URLSearchParams(window.location.search);
    this.isPreviewMode = urlParams.has('test') || urlParams.has('milf') || urlParams.has('preview');
    if (this.isPreviewMode) {
      this.setupPreviewModeBanner();
    }

    this.initDOM();
    this.bindEvents();
    this.loadState();
    this.checkForNewHunts();
  }

  setupPreviewModeBanner() {
    if (document.getElementById('milf-preview-banner')) return;
    const banner = document.createElement('div');
    banner.id = 'milf-preview-banner';
    banner.innerHTML = '✨ MILF PREVIEW MODE — FACIT AKTIVERAT 👁️';
    banner.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; background: linear-gradient(90deg, #ff007f, #7928ca); color: white; text-align: center; font-size: 0.75rem; font-weight: 800; padding: 6px 10px; z-index: 99999; box-shadow: 0 2px 10px rgba(0,0,0,0.5); letter-spacing: 1px;';
    document.body.appendChild(banner);
    document.body.style.paddingTop = '28px';
  }

  initDOM() {
    // Views
    this.lobbyView = document.getElementById('lobby-view');
    this.gameView = document.getElementById('game-view');
    this.victoryView = document.getElementById('victory-view');
    this.unboxingModal = document.getElementById('unboxing-modal');

    // Inputs & Team
    this.teamNameInput = document.getElementById('team-name-input');
    this.huntsListContainer = document.getElementById('hunts-list');
    this.displayTeamName = document.getElementById('display-team-name');

    // Game Elements
    this.levelCounter = document.getElementById('level-counter');
    this.progressBarFill = document.getElementById('progress-bar-fill');
    this.currentRarityBadge = document.getElementById('current-rarity-badge');
    this.currentLevelTitle = document.getElementById('current-level-title');
    this.riddleText = document.getElementById('riddle-text');
    this.codeForm = document.getElementById('code-form');
    this.codeInput = document.getElementById('code-input');
    this.errorMessage = document.getElementById('error-message');
    this.squishyGallery = document.getElementById('squishy-gallery');

    // Modal Elements
    this.crateWrapper = document.getElementById('crate-wrapper');
    this.itemRevealBox = document.getElementById('item-reveal-box');
    this.revealRarity = document.getElementById('reveal-rarity');
    this.revealEmoji = document.getElementById('reveal-emoji');
    this.revealName = document.getElementById('reveal-name');
    this.revealDesc = document.getElementById('reveal-desc');
    this.btnModalContinue = document.getElementById('btn-modal-continue');

    // Victory Elements
    this.victoryTeamName = document.getElementById('victory-team-name');
    this.victoryCount = document.getElementById('victory-count');

    // Buttons
    this.btnStartHunt = document.getElementById('btn-start-hunt');
    this.btnResetGame = document.getElementById('btn-reset-game');
    this.btnReplayGame = document.getElementById('btn-replay-game');
    this.btnResetFromVictory = document.getElementById('btn-reset-from-victory');
  }

  bindEvents() {
    // Team Name input change
    this.teamNameInput.addEventListener('input', (e) => {
      this.teamName = e.target.value.trim() || 'Squishy Squad';
      localStorage.setItem('squishy_team_name', this.teamName);
      if (this.displayTeamName) this.displayTeamName.textContent = this.teamName;
    });

    // Start hunt button
    this.btnStartHunt.addEventListener('click', () => {
      soundSynth.playSquish();
      this.startActiveHunt();
    });

    // Submit code form
    this.codeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.verifyCode();
    });

    // Unboxing modal continue button
    this.btnModalContinue.addEventListener('click', () => {
      soundSynth.playSquish();
      this.closeUnboxingModal();
    });

    // Reset game button
    this.btnResetGame.addEventListener('click', () => {
      if (confirm('Vill du verkligen börja om den här jakten?')) {
        this.resetCurrentHunt();
      }
    });

    // Replay game button
    this.btnReplayGame.addEventListener('click', () => {
      soundSynth.playSquish();
      this.switchView('lobby-view');
    });

    if (this.btnResetFromVictory) {
      this.btnResetFromVictory.addEventListener('click', () => {
        if (confirm('Vill du nollställa jakten så att ett nytt lag kan spela?')) {
          this.resetCurrentHunt();
          this.switchView('game-view');
        }
      });
    }

    // Safari & Mobile Visibility Lifecycle (Auto-check git commits on tab focus)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.checkForNewHunts();
      }
    });

    window.addEventListener('focus', () => {
      this.checkForNewHunts();
    });
  }

  loadState() {
    // Load Team Name
    const savedTeam = localStorage.getItem('squishy_team_name');
    if (savedTeam) {
      this.teamName = savedTeam;
      this.teamNameInput.value = savedTeam;
    }

    // Load Progress for current hunt
    this.loadHuntProgress(this.currentHuntId);
  }

  loadHuntProgress(huntId) {
    const storageKey = `squishy_squad_${huntId}_progress`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        this.progress = JSON.parse(saved);
      } catch (err) {
        this.progress = { currentLevel: 1, unlockedLevels: [], completed: false };
      }
    } else {
      this.progress = { currentLevel: 1, unlockedLevels: [], completed: false };
    }
  }

  saveHuntProgress() {
    const storageKey = `squishy_squad_${this.currentHuntId}_progress`;
    localStorage.setItem(storageKey, JSON.stringify(this.progress));
  }

  // Fetch hunts.json for active/coming_soon status updates
  async checkForNewHunts(force = false) {
    const now = Date.now();
    if (!force && this._lastHuntCheck && (now - this._lastHuntCheck < 30000)) {
      return;
    }
    this._lastHuntCheck = now;

    try {
      const response = await fetch(`hunts.json?t=${now}`);
      if (response.ok) {
        const data = await response.json();
        this.huntsData = data.hunts || [];
        this.renderHuntsList();
      }
    } catch (err) {
      // Fallback if offline
      this.huntsData = [
        { id: "hunt_1", title: "Squishie Hunt: Vecka 32", subtitle: "5 Hemliga Gömställen", status: "active", levelsCount: 5 },
        { id: "hunt_2", title: "Squishie Hunt: Slutjakten", subtitle: "Jordgubbs-Mysteriet", status: "coming_soon", levelsCount: 2 }
      ];
      this.renderHuntsList();
    }
  }

  renderHuntsList() {
    if (!this.huntsListContainer) return;
    this.huntsListContainer.innerHTML = '';

    this.huntsData.forEach(hunt => {
      const card = document.createElement('div');
      const isActive = hunt.status === 'active';
      const isSelected = hunt.id === this.currentHuntId;
      card.className = `hunt-card ${isActive ? 'active' : 'coming-soon'} ${isSelected ? 'selected' : ''}`;

      card.innerHTML = `
        <div class="hunt-card-info">
          <h4>${hunt.title} ${isSelected ? '✓' : ''}</h4>
          <p>${hunt.subtitle}</p>
        </div>
        <span class="hunt-card-status ${isActive ? (isSelected ? 'selected' : 'active') : 'soon'}">
          ${isActive ? (isSelected ? 'VALD 🎯' : 'AKTIV 🚀') : 'KOMMER SNART 🔒'}
        </span>
      `;

      if (isActive) {
        card.addEventListener('click', () => {
          this.currentHuntId = hunt.id;
          this.loadHuntProgress(this.currentHuntId);
          this.renderHuntsList();
        });
      }

      this.huntsListContainer.appendChild(card);
    });
  }

  switchView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const target = document.getElementById(viewId);
    if (target) target.classList.add('active');
  }

  startActiveHunt() {
    const huntData = GAME_DATA[this.currentHuntId];
    if (!huntData) return;

    if (this.displayTeamName) this.displayTeamName.textContent = this.teamName;

    // Check if hunt is already completed
    if (this.progress.completed) {
      this.showVictoryScreen();
      return;
    }

    // Set level index
    this.currentLevelIndex = Math.min(this.progress.currentLevel - 1, huntData.levels.length - 1);
    this.renderCurrentLevel();
    this.switchView('game-view');
  }

  renderCurrentLevel() {
    const huntData = GAME_DATA[this.currentHuntId];
    if (!huntData) return;

    const totalLevels = huntData.levels.length;
    const currentData = huntData.levels[this.currentLevelIndex];

    // Update Header Counter & Progress Bar
    this.levelCounter.textContent = `NIVÅ ${this.currentLevelIndex + 1} / ${totalLevels}`;
    const fillPct = Math.round(((this.currentLevelIndex + 1) / totalLevels) * 100);
    this.progressBarFill.style.width = `${fillPct}%`;

    // Update Challenge Card
    this.currentRarityBadge.textContent = currentData.rarity.toUpperCase();
    this.currentRarityBadge.className = `badge-rarity ${currentData.rarity}`;
    this.currentLevelTitle.textContent = currentData.title;

    if (this.isPreviewMode) {
      this.riddleText.innerHTML = `${currentData.riddle}<br><br><div style="background: rgba(255, 215, 0, 0.15); border: 1px dashed #ffd700; padding: 10px; border-radius: 10px; font-weight: bold; color: #ffd700; font-size: 0.9rem; text-align: center;">🔑 FACIT-KOD: <span style="font-size: 1.1rem; letter-spacing: 2px; color: #ffffff; text-shadow: 0 0 8px #ffd700;">${currentData.code}</span></div>`;
    } else {
      this.riddleText.textContent = currentData.riddle;
    }

    // Reset Input
    this.codeInput.value = '';
    this.errorMessage.classList.add('hidden');

    // Render Squishy Gallery
    this.renderGallery(totalLevels);
  }

  renderGallery(totalLevels) {
    const huntData = GAME_DATA[this.currentHuntId];
    this.squishyGallery.innerHTML = '';

    for (let i = 0; i < totalLevels; i++) {
      const slot = document.createElement('div');
      const isUnlocked = this.progress.unlockedLevels.includes(i + 1);

      slot.className = `squishy-slot ${isUnlocked ? 'unlocked' : 'locked'}`;
      if (isUnlocked && huntData.levels[i]) {
        slot.textContent = huntData.levels[i].itemEmoji;
        slot.title = huntData.levels[i].itemName;
      } else {
        slot.textContent = '❓';
      }
      this.squishyGallery.appendChild(slot);
    }
  }

  verifyCode() {
    const entered = this.codeInput.value.replace(/\s+/g, '').toUpperCase();
    const huntData = GAME_DATA[this.currentHuntId];
    if (!huntData) return;

    const currentData = huntData.levels[this.currentLevelIndex];
    if (!currentData) return;

    if (entered === currentData.code.toUpperCase()) {
      // SUCCESS!
      soundSynth.playSquish();
      this.errorMessage.classList.add('hidden');
      this.triggerUnboxingModal(currentData);
    } else {
      // ERROR!
      soundSynth.playError();
      this.errorMessage.classList.remove('hidden');
      this.codeInput.parentElement.classList.add('shake-error');
      setTimeout(() => {
        this.codeInput.parentElement.classList.remove('shake-error');
      }, 400);
    }
  }

  triggerUnboxingModal(levelData) {
    // Show Modal
    this.unboxingModal.classList.remove('hidden');

    // Reset Modal State to Shaking Crate
    this.crateWrapper.classList.remove('hidden');
    this.crateWrapper.classList.add('shake-animation');
    this.itemRevealBox.classList.add('hidden');
    this.btnModalContinue.classList.add('hidden');

    soundSynth.playUnboxShake();

    // After 700ms reveal item
    setTimeout(() => {
      this.crateWrapper.classList.add('hidden');
      this.itemRevealBox.classList.remove('hidden');
      this.btnModalContinue.classList.remove('hidden');

      this.revealRarity.textContent = levelData.rarity.toUpperCase();
      this.revealRarity.className = `badge-rarity ${levelData.rarity}`;
      this.revealEmoji.textContent = levelData.itemEmoji;
      this.revealName.textContent = levelData.itemName;
      this.revealDesc.textContent = levelData.description;

      const huntData = GAME_DATA[this.currentHuntId];
      const isFinal = huntData && this.currentLevelIndex === huntData.levels.length - 1;
      const btnSpan = this.btnModalContinue.querySelector('span');
      if (btnSpan) {
        btnSpan.textContent = isFinal ? 'VISA SEGERN 🏆' : 'NÄSTA LEDTRÅD ➡️';
      }

      soundSynth.playSuccess();

      // Trigger Confetti Explosion
      if (typeof confetti === 'function') {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    }, 700);
  }

  closeUnboxingModal() {
    this.unboxingModal.classList.add('hidden');

    const huntData = GAME_DATA[this.currentHuntId];
    const levelNumber = this.currentLevelIndex + 1;

    // Mark current level as unlocked
    if (!this.progress.unlockedLevels.includes(levelNumber)) {
      this.progress.unlockedLevels.push(levelNumber);
    }

    // Advance to next level or Victory
    if (this.currentLevelIndex + 1 < huntData.levels.length) {
      this.currentLevelIndex++;
      this.progress.currentLevel = this.currentLevelIndex + 1;
      this.saveHuntProgress();
      this.renderCurrentLevel();
    } else {
      // Completed Hunt!
      this.progress.completed = true;
      this.saveHuntProgress();
      this.showVictoryScreen();
    }
  }

  showVictoryScreen() {
    const huntData = GAME_DATA[this.currentHuntId];
    const totalLevels = huntData ? huntData.levels.length : 5;

    if (this.victoryTeamName) this.victoryTeamName.textContent = this.teamName;
    if (this.victoryCount) this.victoryCount.textContent = `${totalLevels} / ${totalLevels}`;

    this.switchView('victory-view');
    soundSynth.playSuccess();

    if (typeof confetti === 'function') {
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.5 }
      });
    }
  }

  resetCurrentHunt() {
    this.progress = { currentLevel: 1, unlockedLevels: [], completed: false };
    this.saveHuntProgress();
    this.currentLevelIndex = 0;
    this.renderCurrentLevel();
  }
}

// Initialize App on DOM Load
document.addEventListener('DOMContentLoaded', () => {
  window.squishyApp = new SquishyHuntApp();
});
