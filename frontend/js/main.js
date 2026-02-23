/**
 * Lobby Logic — index.html
 */

document.addEventListener('DOMContentLoaded', () => {
    // VS Computer elements
    const botNicknameInput = document.getElementById('bot-nickname');
    const difficultySelect = document.getElementById('difficulty');
    const startBotBtn = document.getElementById('start-bot-btn');

    // VS Local elements
    const p1NicknameInput = document.getElementById('p1-nickname');
    const p2NicknameInput = document.getElementById('p2-nickname');
    const startLocalBtn = document.getElementById('start-local-btn');

    // VS Online elements
    const onlineNicknameInput = document.getElementById('online-nickname');
    const roomCodeInput = document.getElementById('room-code');
    const createBtn = document.getElementById('create-btn');
    const joinBtn = document.getElementById('join-btn');

    const errorDisplay = document.getElementById('error-display');

    // Local Storage for player name
    const savedName = localStorage.getItem('ttt_nickname');
    if (savedName) {
        botNicknameInput.value = savedName;
        p1NicknameInput.value = savedName;
        onlineNicknameInput.value = savedName;
    }

    const showError = (msg) => {
        errorDisplay.textContent = msg;
        setTimeout(() => { errorDisplay.textContent = ''; }, 3000);
    };

    const persistName = (name) => {
        if (name) localStorage.setItem('ttt_nickname', name);
    };

    // Mode 1: Bot
    startBotBtn.addEventListener('click', () => {
        const name = botNicknameInput.value.trim() || 'Player';
        const difficulty = difficultySelect.value;
        persistName(name);
        window.location.href = `/game.html?mode=bot&nickname=${encodeURIComponent(name)}&difficulty=${difficulty}`;
    });

    // Mode 2: Local
    startLocalBtn.addEventListener('click', () => {
        const p1 = p1NicknameInput.value.trim() || 'Player 1';
        const p2 = p2NicknameInput.value.trim() || 'Player 2';
        persistName(p1);
        window.location.href = `/game.html?mode=local&p1=${encodeURIComponent(p1)}&p2=${encodeURIComponent(p2)}`;
    });

    // Mode 3: Online
    createBtn.addEventListener('click', () => {
        const name = onlineNicknameInput.value.trim() || 'Player';
        persistName(name);
        window.location.href = `/game.html?mode=online&nickname=${encodeURIComponent(name)}&action=create`;
    });

    joinBtn.addEventListener('click', () => {
        const name = onlineNicknameInput.value.trim() || 'Player';
        const roomCode = roomCodeInput.value.trim().toUpperCase();
        if (!roomCode || roomCode.length !== 6) {
            showError('Enter a valid 6-digit room code');
            return;
        }
        persistName(name);
        window.location.href = `/game.html?mode=online&nickname=${encodeURIComponent(name)}&room=${roomCode}`;
    });
});
