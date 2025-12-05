// Gestion de la progression entre les pages

// Données de progression par défaut
const defaultProgression = {
    seeds: 0,
    unlockedChapters: [1], // Chapitre 1 débloqué par défaut
    completedChapters: [],
    rank: "Apprenti Éconumérique",
    badges: []
};

// Initialiser la progression
function initProgression() {
    if (!localStorage.getItem('nirdProgression')) {
        localStorage.setItem('nirdProgression', JSON.stringify(defaultProgression));
        localStorage.setItem('nirdSeeds', '0');
        localStorage.setItem('chapter1Unlocked', 'true');
    }
}

// Obtenir la progression actuelle
function getProgression() {
    const progression = JSON.parse(localStorage.getItem('nirdProgression') || JSON.stringify(defaultProgression));
    
    // Mettre à jour avec les données stockées séparément
    progression.seeds = parseInt(localStorage.getItem('nirdSeeds') || '0');
    
    // Vérifier les chapitres débloqués
    progression.unlockedChapters = [1]; // Toujours débloqué
    for (let i = 2; i <= 4; i++) {
        if (localStorage.getItem(`chapter${i}Unlocked`) === 'true') {
            if (!progression.unlockedChapters.includes(i)) {
                progression.unlockedChapters.push(i);
            }
        }
    }
    
    return progression;
}

// Sauvegarder la progression
function saveProgression(progression) {
    localStorage.setItem('nirdProgression', JSON.stringify(progression));
    
    // Sauvegarder les graines séparément
    localStorage.setItem('nirdSeeds', progression.seeds.toString());
    
    // Sauvegarder les chapitres débloqués
    progression.unlockedChapters.forEach(chapter => {
        if (chapter !== 1) { // Le chapitre 1 est toujours débloqué
            localStorage.setItem(`chapter${chapter}Unlocked`, 'true');
        }
    });
}

// Ajouter des graines
function addSeeds(amount) {
    let progression = getProgression();
    progression.seeds += amount;
    saveProgression(progression);
    
    // Mettre à jour le grade si nécessaire
    updateRank(progression.seeds);
    
    return progression.seeds;
}

// Mettre à jour le grade
function updateRank(seeds) {
    let rank = "Apprenti Éconumérique";
    if (seeds >= 50) rank = "Bricoleur des Communs";
    if (seeds >= 100) rank = "Ambassadeur Libre";
    if (seeds >= 200) rank = "Architecte de la Transition";
    
    let progression = getProgression();
    progression.rank = rank;
    saveProgression(progression);
    
    return rank;
}

// Débloquer un chapitre
function unlockChapter(chapterNumber) {
    let progression = getProgression();
    
    if (!progression.unlockedChapters.includes(chapterNumber)) {
        progression.unlockedChapters.push(chapterNumber);
        saveProgression(progression);
        
        // Sauvegarder aussi séparément pour un accès facile
        localStorage.setItem(`chapter${chapterNumber}Unlocked`, 'true');
        
        return true;
    }
    
    return false;
}

// Compléter un chapitre
function completeChapter(chapterNumber) {
    let progression = getProgression();
    
    if (!progression.completedChapters.includes(chapterNumber)) {
        progression.completedChapters.push(chapterNumber);
        
        // Donner des graines bonus
        progression.seeds += 30;
        
        saveProgression(progression);
        
        // Débloquer le chapitre suivant
        if (chapterNumber < 4) {
            unlockChapter(chapterNumber + 1);
        }
        
        return true;
    }
    
    return false;
}

// Vérifier si un chapitre est débloqué
function isChapterUnlocked(chapterNumber) {
    return localStorage.getItem(`chapter${chapterNumber}Unlocked`) === 'true' || chapterNumber === 1;
}

// Obtenir le grade actuel
function getCurrentRank() {
    const progression = getProgression();
    return progression.rank;
}

// Obtenir le nombre de graines
function getSeedCount() {
    return parseInt(localStorage.getItem('nirdSeeds') || '0');
}

// Calculer la progression globale
function calculateGlobalProgress() {
    const progression = getProgression();
    return (progression.unlockedChapters.length / 4) * 100;
}

// Réinitialiser la progression
function resetProgression() {
    localStorage.clear();
    initProgression();
    return defaultProgression;
}

// Exporter la progression (pour sauvegarde)
function exportProgression() {
    const progression = getProgression();
    return JSON.stringify(progression, null, 2);
}

// Importer la progression
function importProgression(data) {
    try {
        const progression = JSON.parse(data);
        saveProgression(progression);
        return true;
    } catch (error) {
        console.error('Erreur lors de l\'importation de la progression:', error);
        return false;
    }
}

// Ajouter un badge
function addBadge(badgeName) {
    let progression = getProgression();
    
    if (!progression.badges.includes(badgeName)) {
        progression.badges.push(badgeName);
        saveProgression(progression);
        return true;
    }
    
    return false;
}

// Vérifier les badges
function checkForBadges() {
    const progression = getProgression();
    const badges = [];
    
    // Badge pour avoir désactivé les trackers
    if (localStorage.getItem('trackersDisabled') === 'true') {
        badges.push('Détective de l\'Obsolescence');
    }
    
    // Badge pour avoir scanné tous les appareils du chapitre 1
    if (localStorage.getItem('chapter1AllScanned') === 'true') {
        badges.push('Scan Master');
    }
    
    // Ajouter les nouveaux badges
    badges.forEach(badge => {
        addBadge(badge);
    });
}

// Initialiser au chargement de la page
document.addEventListener('DOMContentLoaded', function() {
    initProgression();
    checkForBadges();
    
    // Mettre à jour l'affichage de la progression
    updateProgressionDisplay();
});

// Mettre à jour l'affichage de la progression sur la page
function updateProgressionDisplay() {
    // Mettre à jour le nombre de graines
    const seedElements = document.querySelectorAll('#seedCount, .seed-count');
    seedElements.forEach(el => {
        el.textContent = getSeedCount();
    });
    
    // Mettre à jour le grade
    const rankElements = document.querySelectorAll('#userRank, .user-rank');
    rankElements.forEach(el => {
        el.textContent = getCurrentRank();
    });
    
    // Mettre à jour la barre de progression
    const progressFill = document.getElementById('globalProgressFill');
    const progressPercentage = document.getElementById('progressPercentage');
    
    if (progressFill && progressPercentage) {
        const progress = calculateGlobalProgress();
        progressFill.style.width = `${progress}%`;
        progressPercentage.textContent = `${Math.round(progress)}%`;
    }
}

// Fonctions globales accessibles depuis les pages
window.NIRD = window.NIRD || {};
window.NIRD.Progression = {
    initProgression,
    getProgression,
    saveProgression,
    addSeeds,
    updateRank,
    unlockChapter,
    completeChapter,
    isChapterUnlocked,
    getCurrentRank,
    getSeedCount,
    calculateGlobalProgress,
    resetProgression,
    exportProgression,
    importProgression,
    addBadge,
    updateProgressionDisplay
};