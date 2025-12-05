// main.js - Système principal de l'application NIRD

// Configuration globale
const NIRD_CONFIG = {
    version: '1.0.0',
    saveInterval: 30000, // Sauvegarde automatique toutes les 30 secondes
    debugMode: false,
    maxSeeds: 1000,
    colors: {
        green: '#2ecc71',
        blue: '#3498db',
        yellow: '#f1c40f',
        purple: '#9b59b6',
        red: '#e74c3c'
    }
};

// État global de l'application
let appState = {
    initialized: false,
    currentPage: 'index',
    loading: true,
    userPreferences: {
        soundEnabled: true,
        animationsEnabled: true,
        theme: 'dark'
    }
};

// Initialisation de l'application
function initApplication() {
    console.log('🚀 Initialisation de NIRD - L\'Éveil Numérique');
    
    // Vérifier le support de localStorage
    if (!isLocalStorageSupported()) {
        showError('Votre navigateur ne supporte pas la sauvegarde locale. La progression ne pourra pas être sauvegardée.');
        return;
    }
    
    // Charger les préférences utilisateur
    loadUserPreferences();
    
    // Initialiser le système de progression
    if (typeof NIRD !== 'undefined' && NIRD.Progression) {
        NIRD.Progression.initProgression();
    } else {
        // Fallback si progression.js n'est pas chargé
        initFallbackProgression();
    }
    
    // Configurer les événements globaux
    setupGlobalEvents();
    
    // Initialiser les composants de la page actuelle
    initPageComponents();
    
    // Démarrer la sauvegarde automatique
    startAutoSave();
    
    // Marquer comme initialisé
    appState.initialized = true;
    appState.loading = false;
    
    // Masquer l'écran de chargement
    hideLoadingScreen();
    
    // Journalisation
    log('Application initialisée avec succès', 'success');
}

// Vérifier le support de localStorage
function isLocalStorageSupported() {
    try {
        const testKey = '__test__';
        localStorage.setItem(testKey, testKey);
        localStorage.removeItem(testKey);
        return true;
    } catch (e) {
        return false;
    }
}

// Charger les préférences utilisateur
function loadUserPreferences() {
    const savedPrefs = localStorage.getItem('nirdPreferences');
    if (savedPrefs) {
        try {
            appState.userPreferences = JSON.parse(savedPrefs);
        } catch (e) {
            console.error('Erreur lors du chargement des préférences:', e);
        }
    }
    
    // Appliquer les préférences
    applyUserPreferences();
}

// Sauvegarder les préférences utilisateur
function saveUserPreferences() {
    try {
        localStorage.setItem('nirdPreferences', JSON.stringify(appState.userPreferences));
    } catch (e) {
        console.error('Erreur lors de la sauvegarde des préférences:', e);
    }
}

// Appliquer les préférences utilisateur
function applyUserPreferences() {
    const { soundEnabled, animationsEnabled, theme } = appState.userPreferences;
    
    // Thème
    document.body.setAttribute('data-theme', theme);
    
    // Animations
    if (!animationsEnabled) {
        document.body.classList.add('no-animations');
    }
    
    // Son (pour future implémentation)
    // TODO: Implémenter les effets sonores
}

// Configurer les événements globaux
function setupGlobalEvents() {
    // Navigation par clavier
    document.addEventListener('keydown', handleKeyboardNavigation);
    
    // Sauvegarde avant fermeture
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    // Gestion de la visibilité de la page
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Clics sur les boutons d'action
    document.addEventListener('click', delegateActionClicks);
    
    // Gestion des erreurs globales
    window.addEventListener('error', handleGlobalError);
    
    // Gestion des promesses non capturées
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
}

// Navigation par clavier
function handleKeyboardNavigation(e) {
    // Ignorer si l'utilisateur est en train de taper dans un champ
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
    }
    
    switch(e.key) {
        case 'Escape':
            // Fermer les modals ou menus ouverts
            closeAllModals();
            break;
            
        case 's':
        case 'S':
            if (e.ctrlKey) {
                e.preventDefault();
                triggerManualSave();
            }
            break;
            
        case '?':
            if (e.shiftKey) {
                e.preventDefault();
                showHelpModal();
            }
            break;
            
        case 'ArrowLeft':
            // Navigation vers la page précédente
            navigateToPreviousPage();
            break;
            
        case 'ArrowRight':
            // Navigation vers la page suivante
            navigateToNextPage();
            break;
    }
}

// Navigation vers la page précédente
function navigateToPreviousPage() {
    const pages = ['index', 'chapitre1', 'chapitre2', 'chapitre3', 'chapitre4', 'communaute'];
    const currentIndex = pages.indexOf(appState.currentPage);
    
    if (currentIndex > 0) {
        const prevPage = pages[currentIndex - 1];
        navigateTo(prevPage);
    }
}

// Navigation vers la page suivante
function navigateToNextPage() {
    const pages = ['index', 'chapitre1', 'chapitre2', 'chapitre3', 'chapitre4', 'communaute'];
    const currentIndex = pages.indexOf(appState.currentPage);
    
    if (currentIndex < pages.length - 1) {
        const nextPage = pages[currentIndex + 1];
        navigateTo(nextPage);
    }
}

// Navigation vers une page
function navigateTo(page) {
    // Sauvegarder l'état actuel
    saveCurrentState();
    
    // Rediriger vers la page
    switch(page) {
        case 'index':
            window.location.href = 'index.html';
            break;
        case 'chapitre1':
            window.location.href = 'chapitre1.html';
            break;
        case 'chapitre2':
            window.location.href = 'chapitre2.html';
            break;
        case 'chapitre3':
            window.location.href = 'chapitre3.html';
            break;
        case 'chapitre4':
            window.location.href = 'chapitre4.html';
            break;
        case 'communaute':
            window.location.href = 'communaute.html';
            break;
    }
}

// Gestion avant fermeture
function handleBeforeUnload(e) {
    // Sauvegarder l'état actuel
    saveCurrentState();
    
    // Message de confirmation (optionnel)
    if (hasUnsavedChanges()) {
        e.preventDefault();
        e.returnValue = 'Vous avez des modifications non sauvegardées. Êtes-vous sûr de vouloir quitter ?';
        return e.returnValue;
    }
}

// Gestion du changement de visibilité
function handleVisibilityChange() {
    if (document.hidden) {
        // Page cachée, sauvegarder
        saveCurrentState();
    } else {
        // Page visible à nouveau
        log('Retour à l\'application NIRD', 'info');
    }
}

// Délégation des clics sur les boutons d'action
function delegateActionClicks(e) {
    const actionBtn = e.target.closest('.action-btn');
    if (actionBtn) {
        handleActionButton(actionBtn);
    }
    
    const saveBtn = e.target.closest('#saveProgressBtn, .save-btn');
    if (saveBtn) {
        triggerManualSave();
    }
    
    const resetBtn = e.target.closest('.reset-btn');
    if (resetBtn) {
        confirmReset();
    }
}

// Gestion des boutons d'action
function handleActionButton(button) {
    const action = button.dataset.action;
    
    if (!action) return;
    
    // Animation de clic
    animateButtonClick(button);
    
    // Traiter l'action
    switch(action) {
        case 'save':
            triggerManualSave();
            break;
        case 'reset':
            confirmReset();
            break;
        case 'share':
            shareProgress();
            break;
        case 'help':
            showHelpModal();
            break;
        case 'settings':
            showSettingsModal();
            break;
        default:
            // Action spécifique à la page
            handleCustomAction(action, button);
    }
}

// Animation de clic sur bouton
function animateButtonClick(button) {
    if (!appState.userPreferences.animationsEnabled) return;
    
    button.classList.add('clicked');
    setTimeout(() => {
        button.classList.remove('clicked');
    }, 300);
}

// Gestion des erreurs globales
function handleGlobalError(event) {
    console.error('Erreur globale:', event.error);
    
    // Ne pas afficher l'erreur en production
    if (NIRD_CONFIG.debugMode) {
        showError(`Une erreur est survenue: ${event.message}`);
    }
    
    // Journaliser l'erreur
    log(`Erreur: ${event.message}`, 'error');
    
    return false;
}

// Gestion des promesses non capturées
function handleUnhandledRejection(event) {
    console.error('Promesse rejetée non capturée:', event.reason);
    
    // Journaliser
    log(`Promesse rejetée: ${event.reason}`, 'error');
}

// Initialiser les composants de la page
function initPageComponents() {
    // Détecter la page actuelle
    detectCurrentPage();
    
    // Initialiser les composants communs
    initCommonComponents();
    
    // Initialiser les composants spécifiques à la page
    initPageSpecificComponents();
}

// Détecter la page actuelle
function detectCurrentPage() {
    const path = window.location.pathname;
    const page = path.split('/').pop().replace('.html', '');
    
    appState.currentPage = page || 'index';
    
    // Mettre à jour la navigation active
    updateActiveNavigation();
}

// Mettre à jour la navigation active
function updateActiveNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        const href = btn.getAttribute('href');
        if (href && href.includes(appState.currentPage)) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// Initialiser les composants communs
function initCommonComponents() {
    // Barre de progression
    initProgressBar();
    
    // Gestion des modals
    initModals();
    
    // Système de notifications
    initNotifications();
    
    // Tooltips
    initTooltips();
    
    // Formulaire de contact
    initContactForm();
}

// Initialiser la barre de progression
function initProgressBar() {
    const progressFill = document.getElementById('globalProgressFill');
    const progressPercentage = document.getElementById('progressPercentage');
    
    if (progressFill && progressPercentage) {
        // Mettre à jour périodiquement
        setInterval(() => {
            updateProgressDisplay();
        }, 5000);
        
        // Mettre à jour maintenant
        updateProgressDisplay();
    }
}

// Mettre à jour l'affichage de la progression
function updateProgressDisplay() {
    // Récupérer les données de progression
    const seeds = localStorage.getItem('nirdSeeds') || 0;
    const unlockedChapters = getUnlockedChapters();
    
    // Calculer la progression
    const progress = (unlockedChapters.length / 4) * 100;
    
    // Mettre à jour l'affichage
    const progressFill = document.getElementById('globalProgressFill');
    const progressPercentage = document.getElementById('progressPercentage');
    const seedCount = document.getElementById('seedCount');
    const userRank = document.getElementById('userRank');
    
    if (progressFill) {
        progressFill.style.width = `${progress}%`;
    }
    
    if (progressPercentage) {
        progressPercentage.textContent = `${Math.round(progress)}%`;
    }
    
    if (seedCount) {
        seedCount.textContent = seeds;
    }
    
    if (userRank) {
        userRank.textContent = calculateRank(seeds);
    }
}

// Obtenir les chapitres débloqués
function getUnlockedChapters() {
    const unlocked = [];
    for (let i = 1; i <= 4; i++) {
        if (localStorage.getItem(`chapter${i}Unlocked`) === 'true') {
            unlocked.push(i);
        }
    }
    return unlocked;
}

// Calculer le grade
function calculateRank(seeds) {
    seeds = parseInt(seeds) || 0;
    
    if (seeds >= 200) return "Architecte de la Transition";
    if (seeds >= 100) return "Ambassadeur Libre";
    if (seeds >= 50) return "Bricoleur des Communs";
    return "Apprenti Éconumérique";
}

// Initialiser les modals
function initModals() {
    // Créer le conteneur des modals
    const modalContainer = document.createElement('div');
    modalContainer.id = 'modal-container';
    modalContainer.style.display = 'none';
    document.body.appendChild(modalContainer);
}

// Afficher un modal
function showModal(title, content, options = {}) {
    const modalContainer = document.getElementById('modal-container');
    if (!modalContainer) return;
    
    const { size = 'medium', closable = true, buttons = [] } = options;
    
    const modalHTML = `
        <div class="modal-overlay">
            <div class="modal modal-${size}">
                <div class="modal-header">
                    <h3>${title}</h3>
                    ${closable ? '<button class="modal-close">&times;</button>' : ''}
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                ${buttons.length > 0 ? `
                    <div class="modal-footer">
                        ${buttons.map(btn => `
                            <button class="${btn.class || ''}" data-action="${btn.action || 'close'}">
                                ${btn.text}
                            </button>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    
    modalContainer.innerHTML = modalHTML;
    modalContainer.style.display = 'block';
    
    // Configurer les événements
    const closeBtn = modalContainer.querySelector('.modal-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    
    const overlay = modalContainer.querySelector('.modal-overlay');
    if (overlay && closable) {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeModal();
            }
        });
    }
    
    // Configurer les boutons
    modalContainer.querySelectorAll('.modal-footer button').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            if (action === 'close') {
                closeModal();
            } else {
                // Action personnalisée
                handleModalAction(action);
            }
        });
    });
}

// Fermer le modal
function closeModal() {
    const modalContainer = document.getElementById('modal-container');
    if (modalContainer) {
        modalContainer.style.display = 'none';
        modalContainer.innerHTML = '';
    }
}

// Fermer tous les modals
function closeAllModals() {
    closeModal();
}

// Gestion des actions des modals
function handleModalAction(action) {
    switch(action) {
        case 'reset-confirm':
            resetApplication();
            closeModal();
            break;
        case 'export-data':
            exportAllData();
            closeModal();
            break;
        case 'import-data':
            importData();
            closeModal();
            break;
    }
}

// Initialiser les notifications
function initNotifications() {
    // Créer le conteneur des notifications
    const notificationContainer = document.createElement('div');
    notificationContainer.id = 'notification-container';
    document.body.appendChild(notificationContainer);
}

// Afficher une notification
function showNotification(message, type = 'info', duration = 5000) {
    const container = document.getElementById('notification-container');
    if (!container) return;
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-icon">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
        </div>
        <div class="notification-content">${message}</div>
        <button class="notification-close">&times;</button>
    `;
    
    container.appendChild(notification);
    
    // Fermeture automatique
    if (duration > 0) {
        setTimeout(() => {
            notification.classList.add('fading');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, duration);
    }
    
    // Fermeture manuelle
    const closeBtn = notification.querySelector('.notification-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            notification.classList.add('fading');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        });
    }
    
    // Animation d'entrée
    setTimeout(() => {
        notification.classList.add('visible');
    }, 10);
}

// Obtenir l'icône de notification
function getNotificationIcon(type) {
    switch(type) {
        case 'success': return 'check-circle';
        case 'error': return 'exclamation-circle';
        case 'warning': return 'exclamation-triangle';
        default: return 'info-circle';
    }
}

// Initialiser les tooltips
function initTooltips() {
    // Activer les tooltips sur les éléments avec data-tooltip
    document.addEventListener('mouseover', (e) => {
        const element = e.target.closest('[data-tooltip]');
        if (element && !element.hasAttribute('disabled')) {
            showTooltip(element, element.dataset.tooltip);
        }
    });
    
    document.addEventListener('mouseout', (e) => {
        const element = e.target.closest('[data-tooltip]');
        if (element) {
            hideTooltip();
        }
    });
}

// Afficher un tooltip
function showTooltip(element, text) {
    hideTooltip();
    
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    tooltip.textContent = text;
    
    document.body.appendChild(tooltip);
    
    // Positionner le tooltip
    const rect = element.getBoundingClientRect();
    tooltip.style.position = 'fixed';
    tooltip.style.left = `${rect.left + rect.width / 2 - tooltip.offsetWidth / 2}px`;
    tooltip.style.top = `${rect.top - tooltip.offsetHeight - 10}px`;
    
    // Ajuster si hors écran
    const tooltipRect = tooltip.getBoundingClientRect();
    if (tooltipRect.left < 10) {
        tooltip.style.left = '10px';
    }
    if (tooltipRect.right > window.innerWidth - 10) {
        tooltip.style.left = `${window.innerWidth - tooltipRect.width - 10}px`;
    }
    if (tooltipRect.top < 10) {
        tooltip.style.top = `${rect.bottom + 10}px`;
    }
    
    tooltip.classList.add('visible');
}

// Cacher le tooltip
function hideTooltip() {
    const tooltip = document.querySelector('.tooltip');
    if (tooltip) {
        tooltip.remove();
    }
}

// Initialiser le formulaire de contact
function initContactForm() {
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmit);
    }
}

// Gestion de la soumission du formulaire de contact
function handleContactSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {
        name: formData.get('name'),
        email: formData.get('email'),
        message: formData.get('message'),
        subject: formData.get('subject'),
        timestamp: new Date().toISOString()
    };
    
    // Sauvegarder localement
    saveContactMessage(data);
    
    // Afficher confirmation
    showNotification('Message envoyé ! La communauté NIRD te remercie.', 'success');
    
    // Réinitialiser le formulaire
    e.target.reset();
    
    // Donner des graines
    addSeeds(10);
}

// Sauvegarder un message de contact
function saveContactMessage(data) {
    const messages = JSON.parse(localStorage.getItem('nirdContactMessages') || '[]');
    messages.push(data);
    localStorage.setItem('nirdContactMessages', JSON.stringify(messages));
}

// Initialiser les composants spécifiques à la page
function initPageSpecificComponents() {
    switch(appState.currentPage) {
        case 'index':
            initHomePage();
            break;
        case 'chapitre1':
            initChapter1();
            break;
        case 'chapitre2':
            initChapter2();
            break;
        case 'chapitre3':
            initChapter3();
            break;
        case 'chapitre4':
            initChapter4();
            break;
        case 'communaute':
            initCommunityPage();
            break;
    }
}

// Initialisation de la page d'accueil
function initHomePage() {
    // Terminal interactif
    initTerminal();
    
    // Premier bouton d'action
    const disableTrackersBtn = document.getElementById('disableTrackersBtn');
    if (disableTrackersBtn) {
        disableTrackersBtn.addEventListener('click', handleFirstAction);
    }
    
    // Vérifier si l'action a déjà été faite
    if (localStorage.getItem('trackersDisabled') === 'true') {
        const btn = document.getElementById('disableTrackersBtn');
        if (btn) {
            btn.innerHTML = '<i class="fas fa-check"></i> Trackers déjà désactivés';
            btn.disabled = true;
            btn.classList.add('completed');
        }
    }
    
    // Bouton de démarrage
    const startBtn = document.getElementById('startAdventureBtn');
    if (startBtn) {
        startBtn.addEventListener('click', () => {
            log('Démarrage de l\'aventure NIRD', 'info');
        });
    }
}

// Terminal interactif
function initTerminal() {
    const terminalBody = document.getElementById('terminalBody');
    if (!terminalBody) return;
    
    // Ajouter des messages initiaux
    addTerminalMessage('Système NIRD initialisé', 'system');
    addTerminalMessage('Recherche de résistants numériques...', 'system');
    addTerminalMessage('> Bonjour, nouveau résistant. Prêt à commencer ?', 'bot');
    
    // Gérer l'entrée utilisateur
    document.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && document.activeElement !== document.getElementById('terminalInput')) {
            addTerminalMessage('> Utilise le bouton "Désactiver les trackers" pour commencer', 'bot');
        }
    });
}

// Ajouter un message au terminal
function addTerminalMessage(message, type = 'user') {
    const terminalBody = document.getElementById('terminalBody');
    if (!terminalBody) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `terminal-message terminal-${type}`;
    
    if (type === 'user') {
        messageDiv.innerHTML = `<span class="terminal-prompt">$</span> ${message}`;
    } else if (type === 'bot') {
        messageDiv.innerHTML = `<span class="terminal-prompt">></span> ${message}`;
    } else {
        messageDiv.innerHTML = `<span class="terminal-prompt">#</span> ${message}`;
    }
    
    terminalBody.appendChild(messageDiv);
    terminalBody.scrollTop = terminalBody.scrollHeight;
}

// Première action : désactiver les trackers
function handleFirstAction() {
    const btn = document.getElementById('disableTrackersBtn');
    if (!btn) return;
    
    // Animation
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Désactivation...';
    btn.disabled = true;
    
    // Simuler le processus
    setTimeout(() => {
        // Marquer comme fait
        localStorage.setItem('trackersDisabled', 'true');
        
        // Mettre à jour le bouton
        btn.innerHTML = '<i class="fas fa-check"></i> Trackers désactivés !';
        btn.classList.add('success');
        
        // Message dans le terminal
        addTerminalMessage('Trackers désactivés avec succès', 'system');
        addTerminalMessage('Économie estimée : 0.7W par visite', 'system');
        addTerminalMessage('> Excellent ! Tu viens de faire ton premier geste de résistance numérique.', 'bot');
        
        // Donner des graines
        addSeeds(10);
        
        // Débloquer le premier chapitre
        unlockChapter(1);
        
        // Notification
        showNotification('Premier geste de résistance accompli ! +10 graines', 'success');
        
        // Journaliser
        log('Trackers désactivés - première action réussie', 'success');
    }, 1500);
}

// Initialisation des autres chapitres (simplifiée)
function initChapter1() { /* Implémenté dans chapitre1.html */ }
function initChapter2() { /* Implémenté dans chapitre2.html */ }
function initChapter3() { /* Implémenté dans chapitre3.html */ }
function initChapter4() { /* Implémenté dans chapitre4.html */ }
function initCommunityPage() { /* Implémenté dans communaute.html */ }

// Démarrage de la sauvegarde automatique
function startAutoSave() {
    setInterval(() => {
        if (hasUnsavedChanges()) {
            saveCurrentState();
            if (NIRD_CONFIG.debugMode) {
                console.log('Sauvegarde automatique effectuée');
            }
        }
    }, NIRD_CONFIG.saveInterval);
}

// Vérifier s'il y a des changements non sauvegardés
function hasUnsavedChanges() {
    // Pour l'instant, toujours sauvegarder
    // À améliorer avec un système de détection de changements
    return true;
}

// Sauvegarder l'état actuel
function saveCurrentState() {
    try {
        // Sauvegarder la progression
        if (typeof NIRD !== 'undefined' && NIRD.Progression) {
            const progression = NIRD.Progression.getProgression();
            NIRD.Progression.saveProgression(progression);
        }
        
        // Sauvegarder l'état de la page actuelle
        savePageState();
        
        // Sauvegarder les préférences
        saveUserPreferences();
        
        // Journaliser
        log('État sauvegardé', 'info');
        
    } catch (e) {
        console.error('Erreur lors de la sauvegarde:', e);
        log('Erreur de sauvegarde', 'error');
    }
}

// Sauvegarder l'état de la page
function savePageState() {
    const state = {
        page: appState.currentPage,
        timestamp: new Date().toISOString(),
        // Ajouter d'autres données spécifiques à la page
    };
    
    localStorage.setItem(`pageState_${appState.currentPage}`, JSON.stringify(state));
}

// Déclencher une sauvegarde manuelle
function triggerManualSave() {
    saveCurrentState();
    showNotification('Progression sauvegardée !', 'success', 2000);
    
    // Animation sur le bouton de sauvegarde
    const saveBtn = document.getElementById('saveProgressBtn');
    if (saveBtn) {
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<i class="fas fa-check"></i> Sauvegardé !';
        setTimeout(() => {
            saveBtn.innerHTML = originalText;
        }, 2000);
    }
}

// Confirmer la réinitialisation
function confirmReset() {
    showModal(
        'Réinitialiser la progression',
        `
        <p>Es-tu sûr de vouloir réinitialiser ta progression ?</p>
        <p class="warning-text">
            <i class="fas fa-exclamation-triangle"></i>
            Cette action est irréversible. Tu perdras toutes tes graines, badges et progression.
        </p>
        `,
        {
            size: 'small',
            buttons: [
                { text: 'Annuler', class: 'secondary', action: 'close' },
                { text: 'Réinitialiser', class: 'danger', action: 'reset-confirm' }
            ]
        }
    );
}

// Réinitialiser l'application
function resetApplication() {
    try {
        // Supprimer toutes les données NIRD
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith('nird') || 
                key.startsWith('chapter') || 
                key.includes('NIRD') ||
                key.includes('trackers')) {
                keysToRemove.push(key);
            }
        }
        
        keysToRemove.forEach(key => localStorage.removeItem(key));
        
        // Réinitialiser l'état
        appState = {
            initialized: false,
            currentPage: 'index',
            loading: true,
            userPreferences: {
                soundEnabled: true,
                animationsEnabled: true,
                theme: 'dark'
            }
        };
        
        // Notification
        showNotification('Progression réinitialisée. Redémarrage...', 'warning', 3000);
        
        // Rediriger vers l'accueil après un délai
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 3000);
        
    } catch (e) {
        console.error('Erreur lors de la réinitialisation:', e);
        showNotification('Erreur lors de la réinitialisation', 'error');
    }
}

// Partager la progression
function shareProgress() {
    const seeds = localStorage.getItem('nirdSeeds') || 0;
    const rank = calculateRank(seeds);
    const unlocked = getUnlockedChapters().length;
    
    const shareText = `Je suis ${rank} dans NIRD - L'Éveil Numérique ! 🌱\n\nJ'ai collecté ${seeds} graines et débloqué ${unlocked}/4 chapitres.\n\nRejoins la résistance numérique écoresponsable ! #NIRD #NumériqueResponsable`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Ma progression NIRD',
            text: shareText,
            url: window.location.href
        }).catch(e => {
            // Fallback si l'utilisateur annule
            console.log('Partage annulé:', e);
        });
    } else {
        // Fallback pour les navigateurs sans support
        const textarea = document.createElement('textarea');
        textarea.value = shareText;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        
        showNotification('Texte copié dans le presse-papiers !', 'success');
    }
}

// Exporter toutes les données
function exportAllData() {
    const data = {};
    
    // Collecter toutes les données NIRD
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.includes('nird') || key.includes('chapter') || key.includes('NIRD')) {
            try {
                data[key] = JSON.parse(localStorage.getItem(key));
            } catch {
                data[key] = localStorage.getItem(key);
            }
        }
    }
    
    // Ajouter les métadonnées
    data.metadata = {
        exportDate: new Date().toISOString(),
        version: NIRD_CONFIG.version,
        url: window.location.href
    };
    
    // Créer le fichier
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    // Télécharger
    const a = document.createElement('a');
    a.href = url;
    a.download = `nird-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('Données exportées avec succès !', 'success');
}

// Importer des données
function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                importNirdData(data);
            } catch (err) {
                showNotification('Fichier invalide', 'error');
                console.error('Erreur d\'import:', err);
            }
        };
        reader.readAsText(file);
    };
    
    input.click();
}

// Importer les données NIRD
function importNirdData(data) {
    showModal(
        'Importer des données',
        `
        <p>Es-tu sûr de vouloir importer ces données ?</p>
        <p class="warning-text">
            <i class="fas fa-exclamation-triangle"></i>
            Cela écrasera ta progression actuelle.
        </p>
        <div class="import-preview">
            <p><strong>Date d'export :</strong> ${new Date(data.metadata?.exportDate).toLocaleDateString()}</p>
            <p><strong>Graines :</strong> ${data.nirdSeeds || 0}</p>
            <p><strong>Chapitres débloqués :</strong> ${Object.keys(data).filter(k => k.startsWith('chapter') && data[k] === 'true').length}</p>
        </div>
        `,
        {
            size: 'medium',
            buttons: [
                { text: 'Annuler', class: 'secondary', action: 'close' },
                { text: 'Importer', class: 'primary', action: 'import-confirm' }
            ]
        }
    );
    
    // Stocker temporairement les données
    window.tempImportData = data;
}

// Confirmer l'importation
function handleModalAction(action) {
    if (action === 'import-confirm') {
        const data = window.tempImportData;
        if (!data) return;
        
        try {
            // Supprimer les données existantes
            const keysToRemove = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key.includes('nird') || key.includes('chapter') || key.includes('NIRD')) {
                    keysToRemove.push(key);
                }
            }
            keysToRemove.forEach(key => localStorage.removeItem(key));
            
            // Importer les nouvelles données
            Object.entries(data).forEach(([key, value]) => {
                if (key !== 'metadata') {
                    if (typeof value === 'object') {
                        localStorage.setItem(key, JSON.stringify(value));
                    } else {
                        localStorage.setItem(key, value);
                    }
                }
            });
            
            showNotification('Données importées avec succès ! Redémarrage...', 'success', 3000);
            
            setTimeout(() => {
                window.location.reload();
            }, 3000);
            
        } catch (err) {
            showNotification('Erreur lors de l\'importation', 'error');
            console.error('Erreur d\'import:', err);
        }
        
        delete window.tempImportData;
        closeModal();
    } else {
        // Autres actions
        // (déjà géré ailleurs)
    }
}

// Afficher le modal d'aide
function showHelpModal() {
    showModal(
        'Aide et Commandes',
        `
        <div class="help-section">
            <h4><i class="fas fa-keyboard"></i> Raccourcis clavier</h4>
            <ul class="shortcut-list">
                <li><kbd>Ctrl + S</kbd> : Sauvegarder la progression</li>
                <li><kbd>Échap</kbd> : Fermer les fenêtres</li>
                <li><kbd>Flèches</kbd> : Navigation entre pages</li>
                <li><kbd>Shift + ?</kbd> : Afficher cette aide</li>
            </ul>
        </div>
        
        <div class="help-section">
            <h4><i class="fas fa-gamepad"></i> Système de jeu</h4>
            <ul>
                <li><strong>Graines</strong> : Récompenses pour tes actions</li>
                <li><strong>Grades</strong> : Évolue en collectant des graines</li>
                <li><strong>Badges</strong> : Accomplissements spéciaux</li>
                <li><strong>Chapitres</strong> : Débloque-les un par un</li>
            </ul>
        </div>
        
        <div class="help-section">
            <h4><i class="fas fa-life-ring"></i> Support</h4>
            <p>Problème technique ? Contacte la communauté NIRD.</p>
            <button class="action-btn small" id="contactHelpBtn">
                <i class="fas fa-envelope"></i> Contacter
            </button>
        </div>
        `,
        {
            size: 'large'
        }
    );
    
    // Configurer le bouton de contact
    const contactBtn = document.getElementById('contactHelpBtn');
    if (contactBtn) {
        contactBtn.addEventListener('click', () => {
            closeModal();
            showContactModal();
        });
    }
}

// Afficher le modal de contact
function showContactModal() {
    showModal(
        'Contacter la communauté NIRD',
        `
        <form id="help-contact-form">
            <div class="form-group">
                <label for="help-name">Ton nom</label>
                <input type="text" id="help-name" placeholder="Résistant numérique" required>
            </div>
            <div class="form-group">
                <label for="help-email">Email (optionnel)</label>
                <input type="email" id="help-email" placeholder="pour te répondre">
            </div>
            <div class="form-group">
                <label for="help-message">Message</label>
                <textarea id="help-message" rows="4" placeholder="Décris ton problème ou ta suggestion..." required></textarea>
            </div>
            <div class="form-group">
                <label for="help-type">Type de message</label>
                <select id="help-type">
                    <option value="bug">Rapport de bug</option>
                    <option value="suggestion">Suggestion</option>
                    <option value="question">Question</option>
                    <option value="other">Autre</option>
                </select>
            </div>
        </form>
        `,
        {
            size: 'medium',
            buttons: [
                { text: 'Annuler', class: 'secondary', action: 'close' },
                { text: 'Envoyer', class: 'primary', action: 'send-help' }
            ]
        }
    );
}

// Afficher le modal des paramètres
function showSettingsModal() {
    const { soundEnabled, animationsEnabled, theme } = appState.userPreferences;
    
    showModal(
        'Paramètres',
        `
        <div class="settings-section">
            <h4><i class="fas fa-palette"></i> Apparence</h4>
            <div class="setting">
                <label>
                    <input type="radio" name="theme" value="dark" ${theme === 'dark' ? 'checked' : ''}>
                    Thème sombre
                </label>
                <label>
                    <input type="radio" name="theme" value="light" ${theme === 'light' ? 'checked' : ''}>
                    Thème clair
                </label>
            </div>
        </div>
        
        <div class="settings-section">
            <h4><i class="fas fa-sliders-h"></i> Préférences</h4>
            <div class="setting">
                <label>
                    <input type="checkbox" id="setting-animations" ${animationsEnabled ? 'checked' : ''}>
                    Animations
                </label>
                <p class="setting-description">Active/désactive les animations</p>
            </div>
            <div class="setting">
                <label>
                    <input type="checkbox" id="setting-sound" ${soundEnabled ? 'checked' : ''}>
                    Sons (à venir)
                </label>
                <p class="setting-description">Effets sonores</p>
            </div>
        </div>
        
        <div class="settings-section">
            <h4><i class="fas fa-database"></i> Données</h4>
            <div class="setting">
                <button class="action-btn small" id="export-data-btn">
                    <i class="fas fa-download"></i> Exporter mes données
                </button>
                <p class="setting-description">Télécharge une sauvegarde de ta progression</p>
            </div>
            <div class="setting">
                <button class="action-btn small" id="import-data-btn">
                    <i class="fas fa-upload"></i> Importer des données
                </button>
                <p class="setting-description">Restaure une sauvegarde précédente</p>
            </div>
        </div>
        
        <div class="settings-section danger-zone">
            <h4><i class="fas fa-exclamation-triangle"></i> Zone de danger</h4>
            <div class="setting">
                <button class="action-btn small danger" id="reset-data-btn">
                    <i class="fas fa-trash"></i> Réinitialiser toutes les données
                </button>
                <p class="setting-description warning-text">Supprime toute ta progression (irréversible)</p>
            </div>
        </div>
        `,
        {
            size: 'large',
            buttons: [
                { text: 'Annuler', class: 'secondary', action: 'close' },
                { text: 'Sauvegarder', class: 'primary', action: 'save-settings' }
            ]
        }
    );
    
    // Configurer les boutons
    document.getElementById('export-data-btn')?.addEventListener('click', exportAllData);
    document.getElementById('import-data-btn')?.addEventListener('click', importData);
    document.getElementById('reset-data-btn')?.addEventListener('click', confirmReset);
}

// Gérer les actions personnalisées
function handleCustomAction(action, button) {
    // À étendre selon les besoins
    console.log('Action personnalisée:', action, button);
}

// Ajouter des graines
function addSeeds(amount) {
    if (typeof NIRD !== 'undefined' && NIRD.Progression) {
        NIRD.Progression.addSeeds(amount);
    } else {
        // Fallback
        const current = parseInt(localStorage.getItem('nirdSeeds') || '0');
        localStorage.setItem('nirdSeeds', (current + amount).toString());
    }
    
    // Mettre à jour l'affichage
    updateProgressDisplay();
    
    // Animation de graines
    if (appState.userPreferences.animationsEnabled) {
        animateSeeds(amount);
    }
}

// Animer les graines
function animateSeeds(amount) {
    for (let i = 0; i < Math.min(amount, 10); i++) {
        createSeedAnimation();
    }
}

// Créer une animation de graine
function createSeedAnimation() {
    const seed = document.createElement('div');
    seed.className = 'seed-animation';
    seed.innerHTML = '<i class="fas fa-seedling"></i>';
    
    // Position aléatoire
    seed.style.left = `${Math.random() * 80 + 10}%`;
    seed.style.top = `${Math.random() * 20 + 10}%`;
    
    document.body.appendChild(seed);
    
    // Animation
    setTimeout(() => {
        seed.style.transform = 'translateY(100vh) rotate(360deg)';
        seed.style.opacity = '0';
        
        // Nettoyer après l'animation
        setTimeout(() => {
            if (seed.parentNode) {
                seed.remove();
            }
        }, 1000);
    }, 100);
}

// Débloquer un chapitre
function unlockChapter(chapterNumber) {
    localStorage.setItem(`chapter${chapterNumber}Unlocked`, 'true');
    
    // Mettre à jour la navigation
    updateChapterNavigation();
    
    // Notification
    showNotification(`Chapitre ${chapterNumber} débloqué !`, 'success');
    
    // Journaliser
    log(`Chapitre ${chapterNumber} débloqué`, 'success');
}

// Mettre à jour la navigation des chapitres
function updateChapterNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        const href = btn.getAttribute('href');
        if (href) {
            const chapterMatch = href.match(/chapitre(\d)/);
            if (chapterMatch) {
                const chapterNum = parseInt(chapterMatch[1]);
                if (chapterNum > 1) {
                    const isUnlocked = localStorage.getItem(`chapter${chapterNum}Unlocked`) === 'true';
                    if (isUnlocked) {
                        btn.classList.remove('locked');
                    } else {
                        btn.classList.add('locked');
                    }
                }
            }
        }
    });
}

// Fallback si progression.js n'est pas chargé
function initFallbackProgression() {
    console.warn('Chargement du système de progression fallback');
    
    // Initialiser les données de base
    if (!localStorage.getItem('nirdSeeds')) {
        localStorage.setItem('nirdSeeds', '0');
    }
    
    // Le chapitre 1 est toujours débloqué
    localStorage.setItem('chapter1Unlocked', 'true');
}

// Afficher une erreur
function showError(message) {
    showNotification(message, 'error', 10000);
    
    // Journaliser
    log(`ERREUR: ${message}`, 'error');
}

// Journaliser
function log(message, type = 'info') {
    if (!NIRD_CONFIG.debugMode && type === 'info') return;
    
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
    const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️';
    
    console.log(`${prefix} [${timestamp}] ${message}`);
    
    // Sauvegarder dans les logs si debug
    if (NIRD_CONFIG.debugMode) {
        const logs = JSON.parse(localStorage.getItem('nirdLogs') || '[]');
        logs.push({ timestamp: new Date().toISOString(), type, message });
        localStorage.setItem('nirdLogs', JSON.stringify(logs.slice(-100))); // Garder les 100 derniers
    }
}

// Cacher l'écran de chargement
function hideLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 1000);
    }
    
    // Afficher le contenu principal
    const mainContainer = document.getElementById('mainContainer');
    if (mainContainer) {
        mainContainer.style.display = 'block';
    }
}

// Simuler une barre de chargement
function simulateLoading() {
    const loadingProgress = document.getElementById('loadingProgress');
    if (!loadingProgress) return;
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 10;
        if (progress > 100) {
            progress = 100;
            clearInterval(interval);
        }
        loadingProgress.style.width = `${progress}%`;
    }, 200);
}

// Démarrage
document.addEventListener('DOMContentLoaded', () => {
    // Simuler le chargement
    simulateLoading();
    
    // Initialiser après un délai
    setTimeout(initApplication, 1500);
});

// Exposer l'API globale
window.NIRD = window.NIRD || {};
window.NIRD.App = {
    initApplication,
    saveCurrentState,
    addSeeds,
    unlockChapter,
    showNotification,
    showError,
    log
};