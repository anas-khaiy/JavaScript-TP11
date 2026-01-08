// Connexion au serveur Socket.IO
const socket = io();

// Éléments du DOM
const chatForm = document.getElementById('chat-form');
const chatMessages = document.getElementById('chat-messages');
const roomName = document.getElementById('room-name');
const userList = document.getElementById('users');
const joinForm = document.getElementById('join-form');
const joinContainer = document.getElementById('join-container');
const chatContainer = document.querySelector('.chat-container');
const leaveBtn = document.getElementById('leave-btn');
const msgInput = document.getElementById('msg');
const roomSelect = document.getElementById('room');
const customRoomContainer = document.getElementById('custom-room-container');
const customRoomInput = document.getElementById('customRoom');

// Variables pour stocker les informations de l'utilisateur
let username = '';
let room = '';

// Gestion de l'affichage du salon personnalisé
roomSelect.addEventListener('change', () => {
    if (roomSelect.value === 'custom') {
        customRoomContainer.style.display = 'block';
        customRoomInput.required = true;
        customRoomInput.focus();
    } else {
        customRoomContainer.style.display = 'none';
        customRoomInput.required = false;
    }
});

// Gestion du formulaire de connexion
joinForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Récupération des valeurs du formulaire
    username = e.target.elements.username.value.trim();

    if (roomSelect.value === 'custom') {
        room = customRoomInput.value.trim();
    } else {
        room = roomSelect.value;
    }

    if (!username || !room) return;

    // Afficher l'interface de chat et masquer le formulaire de connexion
    joinContainer.style.display = 'none';
    chatContainer.style.display = 'block';

    // Émettre l'événement de connexion au salon
    socket.emit('joinRoom', { username, room });
});

// Gestion du bouton de déconnexion
leaveBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const leaveConfirm = confirm('Êtes-vous sûr de vouloir quitter le chat ?');
    if (leaveConfirm) {
        // Émettre l'événement de déconnexion
        socket.emit('leaveRoom');

        // Revenir à l'écran de connexion
        chatContainer.style.display = 'none';
        joinContainer.style.display = 'block';

        // Vider les messages
        chatMessages.innerHTML = '';

        // Reset inputs
        msgInput.value = '';
    }
});

// Gestion de l'envoi de messages
chatForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Récupérer le message
    const msg = msgInput.value.trim();

    if (!msg) return;

    // Émettre le message au serveur
    socket.emit('chatMessage', msg);

    // Arrêter l'indication de tape immédiatement lors de l'envoi
    socket.emit('stopTyping');

    // Vider l'input et lui redonner le focus
    msgInput.value = '';
    msgInput.focus();
});

// Détecter la frappe pour "typing..."
msgInput.addEventListener('input', () => {
    socket.emit('typing');
});

// Ajouter un délai pour arrêter l'indication "typing..."
let typingTimer;
msgInput.addEventListener('keyup', () => {
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => {
        socket.emit('stopTyping');
    }, 1500);
});

// Fonction pour ajouter un message au DOM
function outputMessage(message) {
    const div = document.createElement('div');
    div.classList.add('message');

    // Ajouter une classe spéciale pour les messages privés ou système
    if (message.isPrivate) {
        div.classList.add('private-message');
    } else if (message.username === 'Système') {
        div.classList.add('system-message');
    }

    div.innerHTML = `
    <p class="meta">${message.username} <span>${message.time}</span></p>
    <p class="text">${message.text}</p>
  `;
    chatMessages.appendChild(div);

    // Scroll automatique vers le bas
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Fonction pour mettre à jour le nom du salon
function updateRoomName(room) {
    roomName.innerHTML = `<i class="fas fa-hashtag"></i> ${room}`;
}

// Fonction pour mettre à jour la liste des utilisateurs
function updateUserList(users) {
    userList.innerHTML = users.map(user => `
    <li><i class="fas fa-circle" style="color: #2ecc71; font-size: 10px; margin-right: 5px;"></i> ${user.username}</li>
  `).join('');
}

// Créer ou obtenir l'indicateur de frappe
function createTypingIndicator() {
    let indicator = document.getElementById('typing-indicator');
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.id = 'typing-indicator';
        // L'insérer avant le formulaire
        chatMessages.parentNode.insertBefore(indicator, chatForm.parentNode);
    }
    return indicator;
}

// Écouteurs d'événements Socket.IO

// Réception d'un message
socket.on('message', (message) => {
    outputMessage(message);
});

// Réception de l'historique des messages
socket.on('messageHistory', (messages) => {
    chatMessages.innerHTML = '';
    messages.forEach(msg => outputMessage(msg));
});

// Mise à jour des informations du salon
socket.on('roomUsers', ({ room, users }) => {
    updateRoomName(room);
    updateUserList(users);
});

// Écouter les événements de frappe
socket.on('userTyping', (username) => {
    const indicator = createTypingIndicator();
    indicator.textContent = `${username} est en train d'écrire...`;
});

socket.on('userStopTyping', () => {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
        indicator.textContent = '';
    }
});

// Gestion des erreurs de connexion
socket.on('connect_error', (error) => {
    console.error('Erreur de connexion:', error);
    alert('Erreur de connexion au serveur. Veuillez réessayer.');
});
