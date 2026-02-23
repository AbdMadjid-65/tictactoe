/**
 * Bot Game Logic — VS Computer Mode
 */

window.initBotGame = function (nickname, difficulty) {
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
    const humanName = nickname || 'Player';
    const botDifficulty = difficulty || 'hard';

    let board = Array(9).fill(null);
    let scores = { X: 0, O: 0, D: 0 };
    let isHumanTurn = true;
    let gameActive = true;

    // Initialization
    playerXName.textContent = `${humanName} (X)`;
    playerOName.textContent = `Computer 🤖 (O)`;
    document.getElementById('connection-status').textContent = 'Live (Local Bot)';
    document.getElementById('connection-status').style.color = 'var(--win-color)';

    const updateTurnDisplay = () => {
        if (isHumanTurn) {
            turnIndicator.textContent = 'YOUR TURN';
            turnIndicator.style.color = 'var(--accent-blue)';
        } else {
            turnIndicator.textContent = 'BOT IS THINKING...';
            turnIndicator.style.color = 'var(--text-secondary)';
        }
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

                const title = winner === 'X' ? 'YOU WIN! 🎉' : 'BOT WINS! 🤖';
                const msg = winner === 'X' ? 'Impressive victory!' : 'Better luck next time.';
                showResult(title, msg);
                return true;
            }
        }

        if (board.every(cell => cell !== null)) {
            gameActive = false;
            scores.D++;
            updateScoresUI();
            showResult('IT\'S A DRAW 🤝', 'A perfect match.');
            return true;
        }

        return false;
    };

    const updateScoresUI = () => {
        scoreX.textContent = scores.X;
        scoreO.textContent = scores.O;
        scoreDraw.textContent = scores.D;
    };

    const makeMove = (index, symbol) => {
        board[index] = symbol;
        cells[index].textContent = symbol;
        cells[index].classList.add(symbol.toLowerCase());

        if (!checkGameOver()) {
            isHumanTurn = !isHumanTurn;
            updateTurnDisplay();
            if (!isHumanTurn) {
                setTimeout(botMove, 600);
            }
        }
    };

    const botMove = () => {
        if (!gameActive) return;
        const bestIndex = window.getBestMove([...board], botDifficulty);
        makeMove(bestIndex, 'O');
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
            if (!gameActive || !isHumanTurn || board[index]) return;
            makeMove(index, 'X');
        });
    });

    rematchBtn.addEventListener('click', () => {
        board = Array(9).fill(null);
        cells.forEach(c => {
            c.textContent = '';
            c.classList.remove('x', 'o', 'winner');
        });
        gameActive = true;
        isHumanTurn = true;
        resultModal.style.display = 'none';
        updateTurnDisplay();
    });

    const leave = () => window.location.href = 'index.html';
    leaveBtn.addEventListener('click', leave);
    modalLeaveBtn.addEventListener('click', leave);

    updateTurnDisplay();
};
