/**
 * Online Multiplayer Logic — Socket.js
 */

window.initOnlineGame = function (nickname) {
    const socket = io();

    // DOM Elements
    const roomDisplay = document.querySelector('#room-display span');
    const connStatus = document.getElementById('connection-status');
    const playerXName = document.getElementById('player-x-name');
    const playerOName = document.getElementById('player-o-name');
    const scoreX = document.getElementById('score-x');
    const scoreO = document.getElementById('score-o');
    const scoreDraw = document.getElementById('score-draw');
    const turnIndicator = document.getElementById('turn-indicator');
    const cells = document.querySelectorAll('.cell');
    const leaveBtn = document.getElementById('leave-btn');

    // Modal Elements
    const resultModal = document.getElementById('result-modal');
    const resultTitle = document.getElementById('result-title');
    const resultMsg = document.getElementById('result-msg');
    const rematchBtn = document.getElementById('rematch-btn');
    const modalLeaveBtn = document.getElementById('modal-leave-btn');

    // State
    const urlParams = new URLSearchParams(window.location.search);
    const myNickname = nickname || urlParams.get('nickname') || 'Player';
    const roomCodeParam = urlParams.get('room');
    const action = urlParams.get('action');

    let mySymbol = null;
    let currentRoomCode = roomCodeParam;
    let isMyTurn = false;
    let gameActive = false;

    // Set initial status for Online mode
    connStatus.textContent = 'Connecting...';
    turnIndicator.textContent = 'Waiting for opponent...';

    // Initialization
    socket.on('connect', () => {
        connStatus.textContent = 'Connected';
        connStatus.style.color = 'var(--win-color)';

        if (action === 'create') {
            socket.emit('create_room', { nickname: myNickname });
        } else if (currentRoomCode) {
            socket.emit('join_room', { roomCode: currentRoomCode, nickname: myNickname });
        } else {
            window.location.href = '/';
        }
    });

    socket.on('disconnect', () => {
        connStatus.textContent = 'Disconnected';
        connStatus.style.color = 'var(--error-color)';
        gameActive = false;
    });

    // Room Events
    socket.on('room_created', (data) => {
        currentRoomCode = data.roomCode;
        mySymbol = data.symbol;
        roomDisplay.textContent = currentRoomCode;
        turnIndicator.textContent = 'Waiting for opponent...';
    });

    socket.on('room_joined', (data) => {
        currentRoomCode = data.roomCode;
        mySymbol = data.symbol;
        roomDisplay.textContent = currentRoomCode;
        updateScores(data.scores);
        renderBoard(data.gameState.board);
    });

    socket.on('game_start', (data) => {
        const playerX = data.players.find(p => p.symbol === 'X');
        const playerO = data.players.find(p => p.symbol === 'O');

        playerXName.textContent = playerX.nickname + ' (X)';
        playerOName.textContent = playerO.nickname + ' (O)';

        gameActive = true;
        updateTurnDisplay(data.gameState.currentTurn);
    });

    // Game Events
    socket.on('move_made', (data) => {
        renderBoard(data.gameState.board);
        updateTurnDisplay(data.gameState.currentTurn);
    });

    socket.on('game_over', (data) => {
        gameActive = false;
        renderBoard(data.gameState.board);
        updateScores(data.scores);

        if (data.gameState.winner === 'draw') {
            showResult('IT\'S A DRAW 🤝', 'Well played by both sides.');
        } else {
            const winnerName = data.gameState.winner === 'X' ? playerXName.textContent : playerOName.textContent;
            const isWinner = data.gameState.winner === mySymbol;

            // Highlight winning cells
            data.gameState.winningCells.forEach(idx => {
                cells[idx].classList.add('winner');
            });

            if (isWinner) {
                showResult('YOU WIN! 🎉', 'Victory is yours!');
            } else {
                showResult('YOU LOSE 😢', `${winnerName} takes the round.`);
            }
        }
    });

    socket.on('opponent_wants_rematch', () => {
        resultMsg.textContent = 'Opponent wants a rematch!';
        resultMsg.style.color = 'var(--accent-blue)';
    });

    socket.on('game_restart', (data) => {
        hideResult();
        cells.forEach(c => {
            c.textContent = '';
            c.classList.remove('x', 'o', 'winner');
        });
        gameActive = true;
        updateTurnDisplay(data.gameState.currentTurn);
    });

    socket.on('player_disconnected', (data) => {
        gameActive = false;
        turnIndicator.textContent = `${data.nickname} disconnected.`;
        turnIndicator.style.color = 'var(--error-color)';
    });

    socket.on('error_msg', (data) => {
        alert(data.message);
        window.location.href = '/';
    });

    // Interaction handlers
    cells.forEach(cell => {
        cell.addEventListener('click', () => {
            if (!gameActive || !isMyTurn) return;
            const index = cell.getAttribute('data-index');
            if (cell.textContent !== '') return;

            socket.emit('make_move', { roomCode: currentRoomCode, cellIndex: parseInt(index) });
        });
    });

    rematchBtn.addEventListener('click', () => {
        socket.emit('play_again_request', { roomCode: currentRoomCode });
        rematchBtn.disabled = true;
        rematchBtn.textContent = 'Waiting for opponent...';
    });

    const leaveLobby = () => {
        window.location.href = '/';
    };

    leaveBtn.addEventListener('click', leaveLobby);
    modalLeaveBtn.addEventListener('click', leaveLobby);

    // Helpers
    function updateTurnDisplay(currentTurn) {
        isMyTurn = currentTurn === mySymbol;
        if (isMyTurn) {
            turnIndicator.textContent = 'YOUR TURN';
            turnIndicator.style.color = 'var(--accent-blue)';
        } else {
            turnIndicator.textContent = 'OPPONENT\'S TURN';
            turnIndicator.style.color = 'var(--text-secondary)';
        }
    }

    function renderBoard(board) {
        board.forEach((val, idx) => {
            if (val) {
                cells[idx].textContent = val;
                cells[idx].classList.add(val.toLowerCase());
            }
        });
    }

    function updateScores(scores) {
        scoreX.textContent = scores.X;
        scoreO.textContent = scores.O;
        scoreDraw.textContent = scores.D;
    }

    function showResult(title, msg) {
        resultTitle.textContent = title;
        resultMsg.textContent = msg;
        resultMsg.style.color = 'var(--text-secondary)';
        resultModal.style.display = 'flex';
        rematchBtn.disabled = false;
        rematchBtn.textContent = 'Play Again';
    }

    function hideResult() {
        resultModal.style.display = 'none';
    }
};
