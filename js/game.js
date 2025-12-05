// game.js - Système de jeu et mini-jeux pour NIRD

// Configuration des jeux
const GAME_CONFIG = {
    difficultyLevels: {
        easy: { timeMultiplier: 1.5, scoreMultiplier: 0.8 },
        normal: { timeMultiplier: 1.0, scoreMultiplier: 1.0 },
        hard: { timeMultiplier: 0.7, scoreMultiplier: 1.3 }
    },
    maxAttempts: 3,
    minigames: {
        energyScanner: {
            id: 'energy-scanner',
            name: 'Scanner Énergétique',
            description: 'Identifie les sources de gaspillage énergétique',
            duration: 120, // secondes
            baseScore: 100
        },
        workshop: {
            id: 'workshop',
            name: 'Atelier de Reconditionnement',
            description: 'Assemble une station de travail à partir de pièces reconditionnées',
            duration: 180,
            baseScore: 150
        },
        archipelago: {
            id: 'archipelago',
            name: 'Archipel des Solutions',
            description: 'Navigue entre les îles et prends les bonnes décisions',
            duration: 240,
            baseScore: 200
        },
        planning: {
            id: 'planning',
            name: 'Planification de Transition',
            description: 'Organise la transition numérique complète de l\'établissement',
            duration: 300,
            baseScore: 250
        }
    }
};

// État du jeu
let gameState = {
    activeGame: null,
    currentScore: 0,
    gameTime: 0,
    attempts: 0,
    completedGames: [],
    achievements: [],
    highScores: {}
};

// Initialiser le système de jeu
function initGameSystem() {
    console.log('🎮 Initialisation du système de jeu NIRD');
    
    // Charger l'état sauvegardé
    loadGameState();
    
    // Initialiser les mini-jeux
    initMinigames();
    
    // Configurer les événements de jeu
    setupGameEvents();
    
    // Mettre à jour les scores
    updateScoreDisplay();
}

// Charger l'état du jeu
function loadGameState() {
    const savedState = localStorage.getItem('nirdGameState');
    if (savedState) {
        try {
            gameState = JSON.parse(savedState);
        } catch (e) {
            console.error('Erreur lors du chargement de l\'état du jeu:', e);
            resetGameState();
        }
    }
}

// Sauvegarder l'état du jeu
function saveGameState() {
    try {
        localStorage.setItem('nirdGameState', JSON.stringify(gameState));
    } catch (e) {
        console.error('Erreur lors de la sauvegarde de l\'état du jeu:', e);
    }
}

// Réinitialiser l'état du jeu
function resetGameState() {
    gameState = {
        activeGame: null,
        currentScore: 0,
        gameTime: 0,
        attempts: 0,
        completedGames: [],
        achievements: [],
        highScores: {}
    };
    saveGameState();
}

// Initialiser les mini-jeux
function initMinigames() {
    // Scanner Énergétique (Chapitre 1)
    initEnergyScanner();
    
    // Atelier de Reconditionnement (Chapitre 2)
    initWorkshopGame();
    
    // Archipel des Solutions (Chapitre 3)
    initArchipelagoGame();
    
    // Planification de Transition (Chapitre 4)
    initPlanningGame();
}

// Configurer les événements de jeu
function setupGameEvents() {
    // Timer de jeu
    setInterval(() => {
        if (gameState.activeGame) {
            gameState.gameTime++;
            updateGameTimer();
        }
    }, 1000);
    
    // Sauvegarde automatique
    setInterval(saveGameState, 30000);
}

// Démarrer un mini-jeu
function startMinigame(gameId, difficulty = 'normal') {
    const gameConfig = GAME_CONFIG.minigames[gameId];
    if (!gameConfig) {
        console.error('Jeu inconnu:', gameId);
        return;
    }
    
    // Vérifier si le jeu est déjà complété
    if (gameState.completedGames.includes(gameId)) {
        if (!confirm('Tu as déjà complété ce jeu. Veux-tu rejouer ?')) {
            return;
        }
    }
    
    // Initialiser l'état du jeu
    gameState.activeGame = gameId;
    gameState.currentScore = 0;
    gameState.gameTime = 0;
    gameState.attempts++;
    gameState.currentDifficulty = difficulty;
    
    // Appliquer les modificateurs de difficulté
    const difficultyConfig = GAME_CONFIG.difficultyLevels[difficulty];
    gameState.timeLimit = Math.floor(gameConfig.duration * difficultyConfig.timeMultiplier);
    gameState.scoreMultiplier = difficultyConfig.scoreMultiplier;
    
    // Afficher l'interface du jeu
    showGameInterface(gameId);
    
    // Démarrer le timer
    startGameTimer();
    
    // Notification
    showGameNotification(`Début du jeu : ${gameConfig.name} (${difficulty})`);
    
    // Journaliser
    logGameEvent('game_start', { game: gameId, difficulty });
}

// Afficher l'interface du jeu
function showGameInterface(gameId) {
    // Cacher l'interface principale
    const mainContent = document.querySelector('.chapter-content');
    if (mainContent) {
        mainContent.style.display = 'none';
    }
    
    // Créer le conteneur du jeu
    const gameContainer = document.createElement('div');
    gameContainer.id = 'game-container';
    gameContainer.className = 'game-container';
    
    // En-tête du jeu
    const gameHeader = document.createElement('div');
    gameHeader.className = 'game-header';
    gameHeader.innerHTML = `
        <div class="game-info">
            <h2 id="game-title">${GAME_CONFIG.minigames[gameId].name}</h2>
            <p id="game-description">${GAME_CONFIG.minigames[gameId].description}</p>
        </div>
        <div class="game-stats">
            <div class="stat">
                <i class="fas fa-clock"></i>
                <span id="game-timer">00:00</span>
            </div>
            <div class="stat">
                <i class="fas fa-star"></i>
                <span id="game-score">0</span>
            </div>
            <div class="stat">
                <i class="fas fa-bolt"></i>
                <span id="game-difficulty">${gameState.currentDifficulty}</span>
            </div>
        </div>
    `;
    
    // Zone de jeu
    const gameArea = document.createElement('div');
    gameArea.id = 'game-area';
    gameArea.className = 'game-area';
    
    // Contrôles du jeu
    const gameControls = document.createElement('div');
    gameControls.className = 'game-controls';
    gameControls.innerHTML = `
        <button class="game-btn" id="pause-game">
            <i class="fas fa-pause"></i> Pause
        </button>
        <button class="game-btn" id="hint-game">
            <i class="fas fa-lightbulb"></i> Indice
        </button>
        <button class="game-btn danger" id="quit-game">
            <i class="fas fa-times"></i> Quitter
        </button>
    `;
    
    // Assembler l'interface
    gameContainer.appendChild(gameHeader);
    gameContainer.appendChild(gameArea);
    gameContainer.appendChild(gameControls);
    
    // Ajouter au DOM
    document.querySelector('.container main').appendChild(gameContainer);
    
    // Initialiser le jeu spécifique
    initSpecificGame(gameId, gameArea);
    
    // Configurer les contrôles
    document.getElementById('pause-game').addEventListener('click', togglePause);
    document.getElementById('hint-game').addEventListener('click', showHint);
    document.getElementById('quit-game').addEventListener('click', confirmQuit);
}

// Initialiser un jeu spécifique
function initSpecificGame(gameId, gameArea) {
    switch(gameId) {
        case 'energy-scanner':
            initEnergyScannerGame(gameArea);
            break;
        case 'workshop':
            initWorkshopGameArea(gameArea);
            break;
        case 'archipelago':
            initArchipelagoGameArea(gameArea);
            break;
        case 'planning':
            initPlanningGameArea(gameArea);
            break;
    }
}

// Démarrer le timer du jeu
function startGameTimer() {
    gameState.timerInterval = setInterval(() => {
        if (!gameState.paused) {
            gameState.gameTime++;
            updateGameTimer();
            
            // Vérifier la limite de temps
            if (gameState.gameTime >= gameState.timeLimit) {
                endGame('timeout');
            }
        }
    }, 1000);
}

// Mettre à jour l'affichage du timer
function updateGameTimer() {
    const timerElement = document.getElementById('game-timer');
    if (timerElement) {
        const minutes = Math.floor(gameState.gameTime / 60);
        const seconds = gameState.gameTime % 60;
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Changement de couleur en fonction du temps restant
        const timeLeft = gameState.timeLimit - gameState.gameTime;
        if (timeLeft < 30) {
            timerElement.style.color = '#e74c3c'; // Rouge
            timerElement.classList.add('blinking');
        } else if (timeLeft < 60) {
            timerElement.style.color = '#f1c40f'; // Jaune
            timerElement.classList.remove('blinking');
        } else {
            timerElement.style.color = '#2ecc71'; // Vert
            timerElement.classList.remove('blinking');
        }
    }
}

// Mettre à jour le score
function updateScore(points) {
    const multiplier = gameState.scoreMultiplier || 1;
    const earnedPoints = Math.floor(points * multiplier);
    
    gameState.currentScore += earnedPoints;
    
    // Mettre à jour l'affichage
    const scoreElement = document.getElementById('game-score');
    if (scoreElement) {
        scoreElement.textContent = gameState.currentScore;
        
        // Animation
        scoreElement.classList.add('score-updated');
        setTimeout(() => {
            scoreElement.classList.remove('score-updated');
        }, 300);
    }
    
    return earnedPoints;
}

// Basculer la pause
function togglePause() {
    gameState.paused = !gameState.paused;
    
    const pauseBtn = document.getElementById('pause-game');
    if (pauseBtn) {
        if (gameState.paused) {
            pauseBtn.innerHTML = '<i class="fas fa-play"></i> Reprendre';
            showPauseOverlay();
        } else {
            pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
            hidePauseOverlay();
        }
    }
}

// Afficher l'overlay de pause
function showPauseOverlay() {
    const overlay = document.createElement('div');
    overlay.id = 'pause-overlay';
    overlay.className = 'pause-overlay';
    overlay.innerHTML = `
        <div class="pause-content">
            <h3>Jeu en pause</h3>
            <p>Temps écoulé: ${Math.floor(gameState.gameTime / 60)}:${(gameState.gameTime % 60).toString().padStart(2, '0')}</p>
            <p>Score: ${gameState.currentScore}</p>
            <button class="game-btn" id="resume-game">
                <i class="fas fa-play"></i> Reprendre
            </button>
        </div>
    `;
    
    document.getElementById('game-container').appendChild(overlay);
    
    document.getElementById('resume-game').addEventListener('click', togglePause);
}

// Cacher l'overlay de pause
function hidePauseOverlay() {
    const overlay = document.getElementById('pause-overlay');
    if (overlay) {
        overlay.remove();
    }
}

// Afficher un indice
function showHint() {
    if (gameState.hintsUsed >= 3) {
        showGameNotification('Plus d\'indices disponibles !', 'warning');
        return;
    }
    
    // Pénalité de score pour utiliser un indice
    const penalty = 10;
    updateScore(-penalty);
    
    gameState.hintsUsed = (gameState.hintsUsed || 0) + 1;
    
    // Afficher l'indice selon le jeu
    const hint = getCurrentGameHint();
    if (hint) {
        showHintModal(hint);
    }
    
    // Journaliser
    logGameEvent('hint_used', { penalty });
}

// Obtenir un indice pour le jeu en cours
function getCurrentGameHint() {
    if (!gameState.activeGame) return null;
    
    const hints = {
        'energy-scanner': [
            'Commence par scanner les serveurs, ce sont les plus gros consommateurs.',
            'Un appareil en veille consomme encore de l\'énergie. Éteins-le complètement !',
            'Les écrans représentent souvent 30% de la consommation d\'un poste informatique.'
        ],
        'workshop': [
            'Vérifie la compatibilité des pièces avant de les assembler.',
            'Linux fonctionne bien même sur du vieux matériel.',
            'Une RAM suffisante est plus importante qu\'un processeur rapide pour la plupart des usages.'
        ],
        'archipelago': [
            'Équilibre tes décisions entre inclusion, responsabilité et durabilité.',
            'Consulte les avis de la communauté avant de prendre une décision importante.',
            'Une solution durable a souvent un retour sur investissement à long terme.'
        ],
        'planning': [
            'Commence par les transformations qui ont le plus d\'impact visuel.',
            'Implique les utilisateurs dès le début du processus.',
            'Prévois une période de transition et de formation.'
        ]
    };
    
    const gameHints = hints[gameState.activeGame];
    if (!gameHints) return null;
    
    const hintIndex = gameState.hintsUsed || 0;
    return gameHints[Math.min(hintIndex, gameHints.length - 1)];
}

// Afficher le modal d'indice
function showHintModal(hint) {
    const modal = document.createElement('div');
    modal.className = 'hint-modal';
    modal.innerHTML = `
        <div class="hint-content">
            <i class="fas fa-lightbulb"></i>
            <h4>Indice</h4>
            <p>${hint}</p>
            <p class="hint-penalty">-10 points pour cet indice</p>
            <button class="game-btn small" id="close-hint">
                OK, j'ai compris
            </button>
        </div>
    `;
    
    document.getElementById('game-container').appendChild(modal);
    
    document.getElementById('close-hint').addEventListener('click', () => {
        modal.remove();
    });
}

// Confirmer la sortie du jeu
function confirmQuit() {
    if (confirm('Es-tu sûr de vouloir quitter le jeu ? Ta progression sera perdue.')) {
        endGame('quit');
    }
}

// Terminer le jeu
function endGame(reason) {
    // Arrêter le timer
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }
    
    // Calculer le score final
    const finalScore = calculateFinalScore(reason);
    
    // Enregistrer le résultat
    recordGameResult(finalScore, reason);
    
    // Afficher l'écran de fin
    showGameOverScreen(finalScore, reason);
    
    // Donner des récompenses
    giveGameRewards(finalScore);
    
    // Journaliser
    logGameEvent('game_end', { 
        game: gameState.activeGame, 
        score: finalScore, 
        reason,
        time: gameState.gameTime
    });
}

// Calculer le score final
function calculateFinalScore(reason) {
    let finalScore = gameState.currentScore;
    
    // Modificateurs selon la raison de fin
    switch(reason) {
        case 'success':
            // Bonus de réussite
            finalScore += Math.floor(gameState.timeLimit / 10);
            break;
        case 'timeout':
            // Pénalité de temps
            finalScore = Math.floor(finalScore * 0.7);
            break;
        case 'quit':
            // Pénalité d'abandon
            finalScore = Math.floor(finalScore * 0.5);
            break;
    }
    
    // Bonus de difficulté
    if (gameState.currentDifficulty === 'hard') {
        finalScore = Math.floor(finalScore * 1.3);
    } else if (gameState.currentDifficulty === 'easy') {
        finalScore = Math.floor(finalScore * 0.8);
    }
    
    return Math.max(0, finalScore); // Score minimum de 0
}

// Enregistrer le résultat du jeu
function recordGameResult(score, reason) {
    const gameId = gameState.activeGame;
    
    // Enregistrer comme complété si réussi
    if (reason === 'success' && !gameState.completedGames.includes(gameId)) {
        gameState.completedGames.push(gameId);
    }
    
    // Mettre à jour le meilleur score
    if (!gameState.highScores[gameId] || score > gameState.highScores[gameId].score) {
        gameState.highScores[gameId] = {
            score: score,
            difficulty: gameState.currentDifficulty,
            time: gameState.gameTime,
            date: new Date().toISOString()
        };
    }
    
    // Sauvegarder
    saveGameState();
}

// Afficher l'écran de fin de jeu
function showGameOverScreen(finalScore, reason) {
    const gameContainer = document.getElementById('game-container');
    if (!gameContainer) return;
    
    const gameConfig = GAME_CONFIG.minigames[gameState.activeGame];
    
    // Créer l'écran de fin
    const gameOverScreen = document.createElement('div');
    gameOverScreen.id = 'game-over-screen';
    gameOverScreen.className = 'game-over-screen';
    
    let message = '';
    let icon = 'trophy';
    let color = '#2ecc71';
    
    switch(reason) {
        case 'success':
            message = 'Félicitations !';
            icon = 'trophy';
            color = '#2ecc71';
            break;
        case 'timeout':
            message = 'Temps écoulé !';
            icon = 'clock';
            color = '#f1c40f';
            break;
        case 'quit':
            message = 'Jeu abandonné';
            icon = 'sign-out-alt';
            color = '#e74c3c';
            break;
    }
    
    gameOverScreen.innerHTML = `
        <div class="game-over-content">
            <div class="game-result-icon" style="color: ${color};">
                <i class="fas fa-${icon}"></i>
            </div>
            <h2>${message}</h2>
            <p>${gameConfig.name}</p>
            
            <div class="game-stats-final">
                <div class="final-stat">
                    <i class="fas fa-star"></i>
                    <div>
                        <div class="stat-label">Score final</div>
                        <div class="stat-value">${finalScore}</div>
                    </div>
                </div>
                <div class="final-stat">
                    <i class="fas fa-clock"></i>
                    <div>
                        <div class="stat-label">Temps</div>
                        <div class="stat-value">${Math.floor(gameState.gameTime / 60)}:${(gameState.gameTime % 60).toString().padStart(2, '0')}</div>
                    </div>
                </div>
                <div class="final-stat">
                    <i class="fas fa-chart-line"></i>
                    <div>
                        <div class="stat-label">Difficulté</div>
                        <div class="stat-value">${gameState.currentDifficulty}</div>
                    </div>
                </div>
            </div>
            
            ${reason === 'success' ? `
                <div class="game-success">
                    <i class="fas fa-check-circle"></i>
                    <p>Tu as réussi le défi !</p>
                </div>
            ` : ''}
            
            <div class="game-actions">
                <button class="game-btn" id="play-again">
                    <i class="fas fa-redo"></i> Rejouer
                </button>
                <button class="game-btn primary" id="continue-game">
                    <i class="fas fa-arrow-right"></i> Continuer
                </button>
            </div>
        </div>
    `;
    
    gameContainer.appendChild(gameOverScreen);
    
    // Configurer les boutons
    document.getElementById('play-again').addEventListener('click', () => {
        // Recommencer le même jeu
        const gameId = gameState.activeGame;
        const difficulty = gameState.currentDifficulty;
        cleanupGame();
        startMinigame(gameId, difficulty);
    });
    
    document.getElementById('continue-game').addEventListener('click', () => {
        // Retourner au contenu principal
        cleanupGame();
        showMainContent();
    });
}

// Nettoyer le jeu
function cleanupGame() {
    // Supprimer l'interface du jeu
    const gameContainer = document.getElementById('game-container');
    if (gameContainer) {
        gameContainer.remove();
    }
    
    // Réinitialiser l'état du jeu
    gameState.activeGame = null;
    gameState.paused = false;
    gameState.hintsUsed = 0;
    
    // Arrêter le timer
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }
}

// Afficher le contenu principal
function showMainContent() {
    const mainContent = document.querySelector('.chapter-content');
    if (mainContent) {
        mainContent.style.display = 'block';
    }
}

// Donner les récompenses du jeu
function giveGameRewards(finalScore) {
    if (finalScore <= 0) return;
    
    // Calculer les graines gagnées
    const seedsEarned = Math.floor(finalScore / 10);
    
    // Ajouter les graines
    if (typeof NIRD !== 'undefined' && NIRD.App) {
        NIRD.App.addSeeds(seedsEarned);
    }
    
    // Vérifier les succès
    checkGameAchievements(finalScore);
    
    // Notification
    showGameNotification(`+${seedsEarned} graines gagnées !`, 'success');
}

// Vérifier les succès
function checkGameAchievements(score) {
    const gameId = gameState.activeGame;
    const difficulty = gameState.currentDifficulty;
    
    const achievements = [];
    
    // Succès de score
    if (score >= 1000) {
        achievements.push({ id: 'score_master', name: 'Maître du Score', description: 'Atteint 1000 points dans un jeu' });
    }
    
    // Succès de difficulté
    if (difficulty === 'hard' && score >= 500) {
        achievements.push({ id: 'hard_mode', name: 'Mode Difficile', description: 'Réussi un jeu en difficulté Hard' });
    }
    
    // Succès de temps
    if (gameState.gameTime < 60) {
        achievements.push({ id: 'speed_runner', name: 'Speed Runner', description: 'Terminé un jeu en moins d\'une minute' });
    }
    
    // Succès sans indice
    if (!gameState.hintsUsed || gameState.hintsUsed === 0) {
        achievements.push({ id: 'no_hints', name: 'Indépendant', description: 'Terminé un jeu sans utiliser d\'indice' });
    }
    
    // Ajouter les nouveaux succès
    achievements.forEach(achievement => {
        if (!gameState.achievements.find(a => a.id === achievement.id)) {
            gameState.achievements.push(achievement);
            unlockAchievement(achievement);
        }
    });
}

// Débloquer un succès
function unlockAchievement(achievement) {
    // Notification
    showGameNotification(`Succès débloqué : ${achievement.name} !`, 'achievement');
    
    // Animation
    showAchievementAnimation(achievement);
    
    // Donner des graines bonus
    if (typeof NIRD !== 'undefined' && NIRD.App) {
        NIRD.App.addSeeds(25);
    }
    
    // Journaliser
    logGameEvent('achievement_unlocked', achievement);
}

// Afficher l'animation de succès
function showAchievementAnimation(achievement) {
    const animation = document.createElement('div');
    animation.className = 'achievement-animation';
    animation.innerHTML = `
        <div class="achievement-content">
            <i class="fas fa-trophy"></i>
            <h4>Succès Débloqué !</h4>
            <h3>${achievement.name}</h3>
            <p>${achievement.description}</p>
            <p class="achievement-reward">+25 graines</p>
        </div>
    `;
    
    document.body.appendChild(animation);
    
    // Animation
    setTimeout(() => {
        animation.classList.add('visible');
    }, 100);
    
    // Nettoyer après animation
    setTimeout(() => {
        animation.classList.remove('visible');
        setTimeout(() => {
            if (animation.parentNode) {
                animation.remove();
            }
        }, 1000);
    }, 3000);
}

// Afficher une notification de jeu
function showGameNotification(message, type = 'info') {
    if (typeof NIRD !== 'undefined' && NIRD.App) {
        NIRD.App.showNotification(message, type);
    } else {
        // Fallback simple
        console.log(`[GAME ${type.toUpperCase()}] ${message}`);
    }
}

// Journaliser un événement de jeu
function logGameEvent(event, data = {}) {
    const logEntry = {
        timestamp: new Date().toISOString(),
        event,
        game: gameState.activeGame,
        ...data
    };
    
    // Sauvegarder les logs de jeu
    const gameLogs = JSON.parse(localStorage.getItem('nirdGameLogs') || '[]');
    gameLogs.push(logEntry);
    localStorage.setItem('nirdGameLogs', JSON.stringify(gameLogs.slice(-100))); // Garder les 100 derniers
}

// Mettre à jour l'affichage des scores
function updateScoreDisplay() {
    // Mettre à jour les meilleurs scores sur la page
    Object.entries(gameState.highScores).forEach(([gameId, highScore]) => {
        const scoreElement = document.getElementById(`highscore-${gameId}`);
        if (scoreElement) {
            scoreElement.textContent = highScore.score;
        }
    });
}

// ==================== IMPLÉMENTATION DES MINI-JEUX ====================

// 1. Scanner Énergétique (Chapitre 1)
function initEnergyScanner() {
    console.log('Initialisation du Scanner Énergétique');
}

function initEnergyScannerGame(gameArea) {
    const devices = [
        { id: 'server', name: 'Serveur', energy: 120, optimized: 60, x: 20, y: 30 },
        { id: 'pc', name: 'Ordinateur', energy: 80, optimized: 20, x: 60, y: 40 },
        { id: 'screen', name: 'Écran', energy: 60, optimized: 15, x: 40, y: 60 },
        { id: 'router', name: 'Routeur', energy: 40, optimized: 10, x: 70, y: 70 },
        { id: 'charger', name: 'Chargeur', energy: 30, optimized: 2, x: 30, y: 20 }
    ];
    
    gameArea.innerHTML = `
        <div class="energy-scanner-game">
            <div class="scanner-instructions">
                <p>Fais glisser le scanner sur les appareils pour analyser leur consommation.</p>
                <p>Double-clique pour optimiser un appareil.</p>
            </div>
            <div class="scanner-room" id="scanner-room">
                ${devices.map(device => `
                    <div class="energy-device" 
                         data-id="${device.id}"
                         data-energy="${device.energy}"
                         data-optimized="${device.optimized}"
                         style="left: ${device.x}%; top: ${device.y}%;">
                        <i class="fas fa-${getDeviceIcon(device.id)}"></i>
                        <span class="device-name">${device.name}</span>
                    </div>
                `).join('')}
                <div class="scanner-cursor" id="scanner-cursor"></div>
            </div>
            <div class="scanner-results-panel">
                <h4>Résultats du scan</h4>
                <div class="results-list" id="scanner-results"></div>
                <div class="energy-summary">
                    <div class="summary-item">
                        <span>Consommation actuelle:</span>
                        <span id="current-consumption">0 W</span>
                    </div>
                    <div class="summary-item">
                        <span>Économie potentielle:</span>
                        <span id="potential-savings">0 W</span>
                    </div>
                    <div class="summary-item">
                        <span>Appareils optimisés:</span>
                        <span id="optimized-count">0/${devices.length}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Initialiser la logique du jeu
    initEnergyScannerLogic(devices);
}

function getDeviceIcon(deviceId) {
    const icons = {
        'server': 'server',
        'pc': 'desktop',
        'screen': 'tv',
        'router': 'wifi',
        'charger': 'charging-station'
    };
    return icons[deviceId] || 'microchip';
}

function initEnergyScannerLogic(devices) {
    const scannerRoom = document.getElementById('scanner-room');
    const scannerCursor = document.getElementById('scanner-cursor');
    const scannerResults = document.getElementById('scanner-results');
    
    let scannedDevices = [];
    let optimizedDevices = [];
    
    // Mouvement du scanner
    scannerRoom.addEventListener('mousemove', (e) => {
        const rect = scannerRoom.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        scannerCursor.style.left = `${x - 50}px`;
        scannerCursor.style.top = `${y - 50}px`;
        
        // Détection de proximité avec les appareils
        const devicesElements = document.querySelectorAll('.energy-device');
        devicesElements.forEach(device => {
            const deviceRect = device.getBoundingClientRect();
            const distance = Math.sqrt(
                Math.pow(e.clientX - (deviceRect.left + deviceRect.width/2), 2) +
                Math.pow(e.clientY - (deviceRect.top + deviceRect.height/2), 2)
            );
            
            if (distance < 100 && !device.classList.contains('nearby')) {
                device.classList.add('nearby');
            } else if (distance >= 100 && device.classList.contains('nearby')) {
                device.classList.remove('nearby');
            }
        });
    });
    
    // Clic sur un appareil pour le scanner
    scannerRoom.addEventListener('click', (e) => {
        const device = e.target.closest('.energy-device');
        if (device) {
            scanDevice(device);
        }
    });
    
    // Double-clic pour optimiser
    scannerRoom.addEventListener('dblclick', (e) => {
        const device = e.target.closest('.energy-device');
        if (device && scannedDevices.includes(device.dataset.id)) {
            optimizeDevice(device);
        }
    });
    
    function scanDevice(device) {
        const deviceId = device.dataset.id;
        
        if (!scannedDevices.includes(deviceId)) {
            scannedDevices.push(deviceId);
            
            // Animation
            device.classList.add('scanned');
            
            // Ajouter au tableau des résultats
            const resultItem = document.createElement('div');
            resultItem.className = 'result-item';
            resultItem.innerHTML = `
                <i class="fas fa-${getDeviceIcon(deviceId)}"></i>
                <span>${device.querySelector('.device-name').textContent}</span>
                <span class="energy-before">${device.dataset.energy}W</span>
                <span class="status">Scanné</span>
            `;
            scannerResults.appendChild(resultItem);
            
            // Donner des points
            updateScore(20);
            
            // Mettre à jour les totaux
            updateEnergyTotals();
            
            // Vérifier si tous les appareils sont scannés
            if (scannedDevices.length === devices.length) {
                showGameNotification('Tous les appareils scannés ! Double-clique pour les optimiser.', 'success');
                updateScore(50); // Bonus
            }
        }
    }
    
    function optimizeDevice(device) {
        const deviceId = device.dataset.id;
        
        if (!optimizedDevices.includes(deviceId)) {
            optimizedDevices.push(deviceId);
            
            // Animation
            device.classList.add('optimized');
            device.classList.remove('scanned');
            
            // Mettre à jour le résultat
            const resultItems = document.querySelectorAll('.result-item');
            resultItems.forEach(item => {
                if (item.querySelector('span').textContent === device.querySelector('.device-name').textContent) {
                    item.innerHTML = `
                        <i class="fas fa-${getDeviceIcon(deviceId)}"></i>
                        <span>${device.querySelector('.device-name').textContent}</span>
                        <span class="energy-before">${device.dataset.energy}W</span>
                        <span>→</span>
                        <span class="energy-after">${device.dataset.optimized}W</span>
                        <span class="status optimized">Optimisé</span>
                    `;
                }
            });
            
            // Donner des points
            const energySaved = device.dataset.energy - device.dataset.optimized;
            updateScore(energySaved * 2);
            
            // Mettre à jour les totaux
            updateEnergyTotals();
            
            // Vérifier si tous les appareils sont optimisés
            if (optimizedDevices.length === devices.length) {
                showGameNotification('Tous les appareils optimisés ! Mission accomplie.', 'success');
                updateScore(100); // Bonus de complétion
                
                // Terminer le jeu avec succès
                setTimeout(() => {
                    endGame('success');
                }, 2000);
            }
        }
    }
    
    function updateEnergyTotals() {
        let current = 0;
        let potential = 0;
        
        devices.forEach(device => {
            if (scannedDevices.includes(device.id)) {
                if (optimizedDevices.includes(device.id)) {
                    current += parseInt(device.optimized);
                } else {
                    current += parseInt(device.energy);
                }
                
                if (!optimizedDevices.includes(device.id)) {
                    potential += (parseInt(device.energy) - parseInt(device.optimized));
                }
            }
        });
        
        document.getElementById('current-consumption').textContent = `${current} W`;
        document.getElementById('potential-savings').textContent = `${potential} W`;
        document.getElementById('optimized-count').textContent = `${optimizedDevices.length}/${devices.length}`;
    }
}

// 2. Atelier de Reconditionnement (Chapitre 2)
function initWorkshopGame() {
    console.log('Initialisation de l\'Atelier de Reconditionnement');
}

function initWorkshopGameArea(gameArea) {
    gameArea.innerHTML = `
        <div class="workshop-game">
            <div class="workshop-instructions">
                <p>Assemble une station de travail en faisant glisser les composants vers les emplacements correspondants.</p>
                <p>Chaque combinaison valide rapporte des points.</p>
            </div>
            <div class="workshop-layout">
                <div class="components-bench" id="components-bench">
                    <!-- Les composants seront ajoutés dynamiquement -->
                </div>
                <div class="workstation-area">
                    <div class="workstation-slots">
                        <div class="slot" data-slot="cpu" id="slot-cpu">
                            <div class="slot-label">CPU</div>
                        </div>
                        <div class="slot" data-slot="ram" id="slot-ram">
                            <div class="slot-label">RAM</div>
                        </div>
                        <div class="slot" data-slot="storage" id="slot-storage">
                            <div class="slot-label">Stockage</div>
                        </div>
                        <div class="slot" data-slot="gpu" id="slot-gpu">
                            <div class="slot-label">GPU</div>
                        </div>
                        <div class="slot" data-slot="os" id="slot-os">
                            <div class="slot-label">OS</div>
                        </div>
                    </div>
                    <div class="workstation-preview" id="workstation-preview">
                        <div class="preview-label">Station en construction</div>
                    </div>
                </div>
            </div>
            <div class="workshop-compatibility">
                <h4>Compatibilité</h4>
                <div class="compatibility-list" id="compatibility-list"></div>
            </div>
        </div>
    `;
    
    // Initialiser les composants
    initWorkshopComponents();
}

function initWorkshopComponents() {
    const components = {
        cpu: [
            { id: 'cpu1', name: 'Intel Core i5-2500', score: 30, compatibleWith: ['ram1', 'ram2'], year: 2011 },
            { id: 'cpu2', name: 'Intel Core i7-3770', score: 50, compatibleWith: ['ram1', 'ram2', 'ram3'], year: 2012 },
            { id: 'cpu3', name: 'AMD Ryzen 5 1600', score: 80, compatibleWith: ['ram3', 'ram4'], year: 2017 }
        ],
        ram: [
            { id: 'ram1', name: 'DDR3 4GB', score: 20, compatibleWith: ['cpu1', 'cpu2'] },
            { id: 'ram2', name: 'DDR3 8GB', score: 40, compatibleWith: ['cpu1', 'cpu2'] },
            { id: 'ram3', name: 'DDR4 8GB', score: 60, compatibleWith: ['cpu2', 'cpu3'] },
            { id: 'ram4', name: 'DDR4 16GB', score: 80, compatibleWith: ['cpu3'] }
        ],
        storage: [
            { id: 'storage1', name: 'HDD 500GB', score: 20, type: 'hdd' },
            { id: 'storage2', name: 'SSD 240GB', score: 50, type: 'ssd' },
            { id: 'storage3', name: 'SSD 500GB', score: 70, type: 'ssd' }
        ],
        gpu: [
            { id: 'gpu1', name: 'GTX 750 Ti', score: 40, power: 'low' },
            { id: 'gpu2', name: 'GTX 1050 Ti', score: 70, power: 'medium' },
            { id: 'gpu3', name: 'RX 570', score: 90, power: 'high' }
        ],
        os: [
            { id: 'os1', name: 'Ubuntu 20.04 LTS', score: 100, type: 'linux' },
            { id: 'os2', name: 'Linux Mint', score: 90, type: 'linux' },
            { id: 'os3', name: 'Debian', score: 80, type: 'linux' }
        ]
    };
    
    // Ajouter les composants au banc
    const bench = document.getElementById('components-bench');
    Object.entries(components).forEach(([type, items]) => {
        const category = document.createElement('div');
        category.className = 'component-category';
        category.innerHTML = `<h5>${type.toUpperCase()}</h5>`;
        
        items.forEach(item => {
            const component = document.createElement('div');
            component.className = 'component';
            component.draggable = true;
            component.dataset.id = item.id;
            component.dataset.type = type;
            component.dataset.score = item.score;
            component.dataset.compatible = JSON.stringify(item.compatibleWith || []);
            component.innerHTML = `
                <i class="fas fa-${getComponentIcon(type)}"></i>
                <span class="component-name">${item.name}</span>
                <span class="component-score">+${item.score} pts</span>
            `;
            
            // Événements de drag & drop
            component.addEventListener('dragstart', handleDragStart);
            
            category.appendChild(component);
        });
        
        bench.appendChild(category);
    });
    
    // Configurer les zones de drop
    const slots = document.querySelectorAll('.slot');
    slots.forEach(slot => {
        slot.addEventListener('dragover', handleDragOver);
        slot.addEventListener('drop', handleDrop);
        slot.addEventListener('dragenter', handleDragEnter);
        slot.addEventListener('dragleave', handleDragLeave);
    });
    
    // Logique de drag & drop
    let draggedComponent = null;
    
    function handleDragStart(e) {
        draggedComponent = this;
        e.dataTransfer.setData('text/plain', this.dataset.id);
        this.classList.add('dragging');
    }
    
    function handleDragOver(e) {
        e.preventDefault();
    }
    
    function handleDragEnter(e) {
        e.preventDefault();
        this.classList.add('drag-over');
    }
    
    function handleDragLeave(e) {
        this.classList.remove('drag-over');
    }
    
    function handleDrop(e) {
        e.preventDefault();
        this.classList.remove('drag-over');
        
        if (!draggedComponent) return;
        
        const slotType = this.dataset.slot;
        const componentType = draggedComponent.dataset.type;
        
        // Vérifier si c'est le bon type de slot
        if (slotType !== componentType) {
            showGameNotification('Mauvais type de composant pour cet emplacement !', 'warning');
            updateScore(-10);
            return;
        }
        
        // Vérifier la compatibilité avec les composants déjà placés
        if (!checkCompatibility(draggedComponent)) {
            showGameNotification('Composant incompatible !', 'warning');
            updateScore(-20);
            return;
        }
        
        // Placer le composant
        this.innerHTML = `
            <div class="slot-content">
                <i class="fas fa-${getComponentIcon(componentType)}"></i>
                <span class="component-name">${draggedComponent.querySelector('.component-name').textContent}</span>
            </div>
        `;
        this.dataset.filled = 'true';
        this.dataset.componentId = draggedComponent.dataset.id;
        this.dataset.score = draggedComponent.dataset.score;
        
        // Donner des points
        const score = parseInt(draggedComponent.dataset.score);
        updateScore(score);
        
        // Mettre à jour la prévisualisation
        updateWorkstationPreview();
        
        // Mettre à jour la liste de compatibilité
        updateCompatibilityList();
        
        // Vérifier si la station est complète
        checkWorkstationComplete();
        
        // Désactiver le composant
        draggedComponent.style.opacity = '0.3';
        draggedComponent.draggable = false;
        draggedComponent.classList.remove('dragging');
        
        draggedComponent = null;
    }
    
    function checkCompatibility(component) {
        const filledSlots = document.querySelectorAll('.slot[data-filled="true"]');
        const componentCompat = JSON.parse(component.dataset.compatible || '[]');
        
        for (const slot of filledSlots) {
            const slotComponentId = slot.dataset.componentId;
            
            // Vérifier la compatibilité CPU-RAM
            if (component.dataset.type === 'cpu' && slot.dataset.slot === 'ram') {
                if (!componentCompat.includes(slotComponentId)) {
                    return false;
                }
            }
            
            if (component.dataset.type === 'ram' && slot.dataset.slot === 'cpu') {
                const cpuSlot = document.getElementById('slot-cpu');
                if (cpuSlot.dataset.filled === 'true') {
                    const cpuCompat = JSON.parse(
                        document.querySelector(`.component[data-id="${cpuSlot.dataset.componentId}"]`).dataset.compatible
                    );
                    if (!cpuCompat.includes(component.dataset.id)) {
                        return false;
                    }
                }
            }
        }
        
        return true;
    }
    
    function updateWorkstationPreview() {
        const preview = document.getElementById('workstation-preview');
        const filledSlots = document.querySelectorAll('.slot[data-filled="true"]');
        
        if (filledSlots.length === 0) {
            preview.innerHTML = '<div class="preview-label">Station en construction</div>';
            return;
        }
        
        let totalScore = 0;
        let componentsList = '<div class="components-summary">';
        
        filledSlots.forEach(slot => {
            const score = parseInt(slot.dataset.score);
            totalScore += score;
            
            const componentName = slot.querySelector('.component-name').textContent;
            componentsList += `
                <div class="component-summary">
                    <i class="fas fa-check-circle"></i>
                    <span>${slot.dataset.slot.toUpperCase()}: ${componentName}</span>
                </div>
            `;
        });
        
        componentsList += '</div>';
        
        preview.innerHTML = `
            <div class="preview-header">
                <div class="preview-label">Station en construction</div>
                <div class="preview-score">Score: ${totalScore}</div>
            </div>
            ${componentsList}
            <div class="performance-estimate">
                <i class="fas fa-chart-line"></i>
                Performance estimée: ${calculatePerformance(totalScore)}/100
            </div>
        `;
    }
    
    function calculatePerformance(score) {
        return Math.min(Math.floor(score / 5), 100);
    }
    
    function updateCompatibilityList() {
        const list = document.getElementById('compatibility-list');
        const filledSlots = document.querySelectorAll('.slot[data-filled="true"]');
        
        if (filledSlots.length === 0) {
            list.innerHTML = '<p>Aucun composant installé</p>';
            return;
        }
        
        let compatibilityHTML = '';
        
        // Vérifier les compatibilités
        filledSlots.forEach(slot => {
            const otherSlots = Array.from(filledSlots).filter(s => s !== slot);
            
            otherSlots.forEach(otherSlot => {
                // Vérifier la compatibilité CPU-RAM
                if ((slot.dataset.slot === 'cpu' && otherSlot.dataset.slot === 'ram') ||
                    (slot.dataset.slot === 'ram' && otherSlot.dataset.slot === 'cpu')) {
                    
                    const cpuSlot = slot.dataset.slot === 'cpu' ? slot : otherSlot;
                    const ramSlot = slot.dataset.slot === 'ram' ? slot : otherSlot;
                    
                    const cpuComponent = document.querySelector(`.component[data-id="${cpuSlot.dataset.componentId}"]`);
                    const cpuCompat = JSON.parse(cpuComponent.dataset.compatible || '[]');
                    
                    if (cpuCompat.includes(ramSlot.dataset.componentId)) {
                        compatibilityHTML += `
                            <div class="compatibility-item compatible">
                                <i class="fas fa-check-circle"></i>
                                <span>CPU et RAM compatibles</span>
                            </div>
                        `;
                    } else {
                        compatibilityHTML += `
                            <div class="compatibility-item incompatible">
                                <i class="fas fa-exclamation-circle"></i>
                                <span>CPU et RAM incompatibles !</span>
                            </div>
                        `;
                    }
                }
            });
        });
        
        list.innerHTML = compatibilityHTML || '<p>Tous les composants sont compatibles ✓</p>';
    }
    
    function checkWorkstationComplete() {
        const allSlots = document.querySelectorAll('.slot');
        const filledSlots = document.querySelectorAll('.slot[data-filled="true"]');
        
        if (allSlots.length === filledSlots.length) {
            // Calculer le score final
            let totalScore = 0;
            filledSlots.forEach(slot => {
                totalScore += parseInt(slot.dataset.score);
            });
            
            // Bonus pour station complète
            const bonus = 100;
            updateScore(bonus);
            
            showGameNotification(`Station complète ! Bonus: +${bonus} points`, 'success');
            
            // Terminer le jeu avec succès
            setTimeout(() => {
                endGame('success');
            }, 3000);
        }
    }
    
    function getComponentIcon(type) {
        const icons = {
            'cpu': 'microchip',
            'ram': 'memory',
            'storage': 'hdd',
            'gpu': 'desktop',
            'os': 'compact-disc'
        };
        return icons[type] || 'microchip';
    }
}

// Les autres jeux (Archipel et Planning) suivraient le même modèle...

// Initialisation automatique
document.addEventListener('DOMContentLoaded', () => {
    // Attendre que main.js soit chargé
    setTimeout(() => {
        if (typeof NIRD !== 'undefined') {
            initGameSystem();
        }
    }, 1000);
});

// Exposer l'API de jeu
window.NIRD = window.NIRD || {};
window.NIRD.Game = {
    initGameSystem,
    startMinigame,
    updateScore,
    showGameNotification,
    unlockAchievement
};