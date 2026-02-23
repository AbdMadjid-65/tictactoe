/**
 * Local Multiplayer Logic — VS Friend (Same PC)
 */

window.initLocalGame = function (player1Name, player2Name) {
    // DOM Elements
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
    const p1 = player1Name || 'Player 1';
    const p2 = player2Name || 'Player 2';

    let board = Array(9).fill(null);
    let scores = { X: 0, O: 0, D: 0 };
    let currentTurn = 'X'; // X starts
    let gameActive = true;

    // Initialization
    playerXName.textContent = `${p1} (X)`;
    playerOName.textContent = `${p2} (O)`;
    document.getElementById('connection-status').textContent = 'Local PvP Mode';
    document.getElementById('connection-status').style.color = 'var(--win-color)';

    const updateTurnDisplay = () => {
        const currentPlayerName = currentTurn === 'X' ? p1 : p2;
        turnIndicator.textContent = `${currentPlayerName.toUpperCase()}'S TURN`;
        turnIndicator.style.color = currentTurn === 'X' ? 'var(--accent-blue)' : 'var(--accent-orange)';
    };

    const checkGameOver = () => {
        const winLines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];

        for (const line of winLines) {
            const [a, b, c] = line;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                const winner = board[a];
                gameActive = false;
                scores[winner]++;
                updateScoresUI();

                // Highlight winning cells
                line.forEach(idx => cells[idx].classList.add('winner'));

                const winnerName = winner === 'X' ? p1 : p2;
                showResult(`${winnerName.toUpperCase()} WINS! 🎉`, 'Excellent teamwork.');
                return true;
            }
        }

        if (board.every(cell => cell !== null)) {
            gameActive = false;
            scores.D++;
            updateScoresUI();
            showResult('IT\'S A DRAW 🤝', 'Both players are equally skilled!');
            return true;
        }

        return false;
    };

    const updateScoresUI = () => {
        scoreX.textContent = scores.X;
        scoreO.textContent = scores.O;
        scoreDraw.textContent = scores.D;
    };

    const showResult = (title, msg) => {
        resultTitle.textContent = title;
        resultMsg.textContent = msg;
        resultModal.style.display = 'flex';
    };

    // Events
    cells.forEach(cell => {
        cell.addEventListener('click', () => {
            const index = cell.getAttribute('data-index');
            if (!gameActive || board[index]) return;

            board[index] = currentTurn;
            cell.textContent = currentTurn;
            cell.classList.add(currentTurn.toLowerCase());

            if (!checkGameOver()) {
                currentTurn = currentTurn === 'X' ? 'O' : 'X';
                updateTurnDisplay();
            }
        });
    });

    rematchBtn.addEventListener('click', () => {
        board = Array(9).fill(null);
        cells.forEach(c => {
            c.textContent = '';
            c.classList.remove('x', 'o', 'winner');
        });
        gameActive = true;
        currentTurn = 'X';
        resultModal.style.display = 'none';
        updateTurnDisplay();
    });

    const leave = () => window.location.href = 'index.html';
    leaveBtn.addEventListener('click', leave);
    modalLeaveBtn.addEventListener('click', leave);

    updateTurnDisplay();
};
