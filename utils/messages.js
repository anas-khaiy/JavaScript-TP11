const moment = require('moment');

// Stockage temporaire des messages en mémoire pour l'historique
const messages = {};

// Format du message
function formatMessage(username, text, room, isPrivate = false) {
    const message = {
        username,
        text,
        room,
        time: moment().format('HH:mm'),
        isPrivate
    };

    // Stocker le message si ce n'est pas un message privé ou système pour l'historique du salon
    // (On pourrait aussi stocker les messages système si on veut)
    if (!isPrivate && room && username !== 'Système') {
        if (!messages[room]) {
            messages[room] = [];
        }

        // Limiter à 50 messages par salon
        if (messages[room].length >= 50) {
            messages[room].shift();
        }

        messages[room].push(message);
    }

    return message;
}

function getRoomMessages(room) {
    return messages[room] || [];
}

module.exports = {
    formatMessage,
    getRoomMessages
};
