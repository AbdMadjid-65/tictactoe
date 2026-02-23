/**
 * Minimax Algorithm with Alpha-Beta Pruning for Tic-Tac-Toe
 */

const WIN_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

const checkWin = (board, player) => {
    return WIN_LINES.some(line => line.every(index => board[index] === player));
};

const checkDraw = (board) => {
    return board.every(cell => cell !== null);
};

const evaluate = (board) => {
    if (checkWin(board, 'O')) return 10;
    if (checkWin(board, 'X')) return -10;
    return 0;
};

const minimax = (board, depth, isMaximizing, alpha, beta) => {
    const score = evaluate(board);

    if (score === 10) return score - depth;
    if (score === -10) return score + depth;
    if (checkDraw(board)) return 0;

    if (isMaximizing) {
        let best = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                board[i] = 'O';
                best = Math.max(best, minimax(board, depth + 1, false, alpha, beta));
                board[i] = null;
                alpha = Math.max(alpha, best);
                if (beta <= alpha) break;
            }
        }
        return best;
    } else {
        let best = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                board[i] = 'X';
                best = Math.min(best, minimax(board, depth + 1, true, alpha, beta));
                board[i] = null;
                beta = Math.min(beta, best);
                if (beta <= alpha) break;
            }
        }
        return best;
    }
};

const getBestMove = (board, difficulty) => {
    const availableMoves = board.map((val, idx) => val === null ? idx : null).filter(val => val !== null);

    if (difficulty === 'easy') {
        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    if (difficulty === 'medium' && Math.random() < 0.5) {
        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    // Hard or Medium (50% chance)
    let bestVal = -Infinity;
    let bestMove = -1;

    for (let i = 0; i < 9; i++) {
        if (board[i] === null) {
            board[i] = 'O';
            let moveVal = minimax(board, 0, false, -Infinity, Infinity);
            board[i] = null;

            if (moveVal > bestVal) {
                bestMove = i;
                bestVal = moveVal;
            }
        }
    }
    return bestMove;
};

// Expose to window for bot.js
window.getBestMove = getBestMove;
