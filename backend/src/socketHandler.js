/**
 * Socket.IO Handler for Tic-Tac-Toe
 */

const roomManager = require('./roomManager');
const { validateMove, checkWinner, checkDraw, createInitialGameState } = require('./gameLogic');

const sanitizeNickname = (name) => {
    if (!name) return 'Player';
    return name.replace(/[^a-zA-Z0-9 ]/g, '').substring(0, 15).trim() || 'Player';
};

module.exports = (io, socket) => {
    console.log(`User connected: ${socket.id}`);

    // Create Room
    socket.on('create_room', ({ nickname }) => {
        const cleanName = sanitizeNickname(nickname);
        const room = roomManager.createRoom(cleanName, socket.id);
        socket.join(room.roomCode);
        socket.emit('room_created', {
            roomCode: room.roomCode,
            nickname: cleanName,
            symbol: 'X'
        });
        console.log(`Room created: ${room.roomCode} by ${cleanName}`);
    });

    // Join Room
    socket.on('join_room', ({ roomCode, nickname }) => {
        const cleanCode = roomCode.toUpperCase();
        const cleanName = sanitizeNickname(nickname);
        const result = roomManager.joinRoom(cleanCode, cleanName, socket.id);

        if (result.error) {
            return socket.emit('error_msg', { message: result.error });
        }

        const room = result.room;
        socket.join(room.roomCode);

        const player = room.players.find(p => p.id === socket.id);

        socket.emit('room_joined', {
            roomCode: room.roomCode,
            nickname: cleanName,
            symbol: player.symbol,
            players: room.players,
            gameState: room.gameState,
            scores: room.scores
        });

        // Notify others
        if (room.players.length === 2) {
            io.to(room.roomCode).emit('game_start', {
                players: room.players,
                gameState: room.gameState
            });
        }

        console.log(`${cleanName} joined room: ${room.roomCode}`);
    });

    // Make Move
    socket.on('make_move', ({ roomCode, cellIndex }) => {
        const room = roomManager.getRoom(roomCode);
        if (!room) return socket.emit('error_msg', { message: 'Room not found' });

        const player = room.players.find(p => p.id === socket.id);
        if (!player) return socket.emit('error_msg', { message: 'Player not in room' });

        const validation = validateMove(room.gameState, cellIndex, player.symbol);
        if (!validation.valid) {
            return socket.emit('error_msg', { message: validation.message });
        }

        // Apply move
        room.gameState.board[cellIndex] = player.symbol;

        // Check for winner
        const winResult = checkWinner(room.gameState.board);
        if (winResult) {
            room.gameState.gameOver = true;
            room.gameState.winner = winResult.winner;
            room.gameState.winningCells = winResult.winningCells;
            room.scores[winResult.winner]++;
            io.to(roomCode).emit('game_over', {
                gameState: room.gameState,
                scores: room.scores
            });
        } else if (checkDraw(room.gameState.board)) {
            room.gameState.gameOver = true;
            room.gameState.winner = 'draw';
            room.scores.D++;
            io.to(roomCode).emit('game_over', {
                gameState: room.gameState,
                scores: room.scores
            });
        } else {
            // Switch turn
            room.gameState.currentTurn = room.gameState.currentTurn === 'X' ? 'O' : 'X';
            io.to(roomCode).emit('move_made', { gameState: room.gameState });
        }
    });

    // Play Again Request
    socket.on('play_again_request', ({ roomCode }) => {
        const room = roomManager.getRoom(roomCode);
        if (!room) return;

        room.playAgainVotes.add(socket.id);

        if (room.playAgainVotes.size === room.players.length && room.players.length === 2) {
            // Reset game
            room.gameState = createInitialGameState();
            room.playAgainVotes.clear();
            io.to(roomCode).emit('game_restart', { gameState: room.gameState });
        } else {
            // Notify other player
            socket.to(roomCode).emit('opponent_wants_rematch');
        }
    });

    // Handle Disconnect
    socket.on('disconnect', () => {
        const result = roomManager.removePlayer(socket.id);
        if (result) {
            const { roomCode, room, player } = result;
            console.log(`User ${player.nickname} left room ${roomCode}`);
            io.to(roomCode).emit('player_disconnected', {
                nickname: player.nickname,
                remainingPlayers: room.players
            });
        }
    });
};
