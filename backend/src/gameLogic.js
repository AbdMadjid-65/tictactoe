/**
 * Game Logic for Tic-Tac-Toe
 */

const WINNING_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

const createInitialGameState = () => {
    return {
        board: Array(9).fill(null),
        currentTurn: 'X',
        gameOver: false,
        winner: null,
        winningCells: []
    };
};

const validateMove = (gameState, cellIndex, playerSymbol) => {
    if (gameState.gameOver) return { valid: false, message: 'Game is already over' };
    if (gameState.currentTurn !== playerSymbol) return { valid: false, message: 'Not your turn' };
    if (cellIndex < 0 || cellIndex > 8) return { valid: false, message: 'Invalid cell index' };
    if (gameState.board[cellIndex] !== null) return { valid: false, message: 'Cell already occupied' };

    return { valid: true };
};

const checkWinner = (board) => {
    for (const combo of WINNING_COMBINATIONS) {
        const [a, b, c] = combo;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return {
                winner: board[a],
                winningCells: combo
            };
        }
    }
    return null;
};

const checkDraw = (board) => {
    return board.every(cell => cell !== null);
};

module.exports = {
    createInitialGameState,
    validateMove,
    checkWinner,
    checkDraw
};
