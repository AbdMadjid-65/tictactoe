/**
 * Room Manager for Tic-Tac-Toe
 */

const { createInitialGameState } = require('./gameLogic');

// Map of roomCode -> { players: [{id, nickname, symbol}], gameState, scores: {X:0, O:0, D:0}, playAgainVotes: Set }
const rooms = new Map();

const generateRoomCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
};

const createRoom = (nickname, socketId) => {
    let roomCode = generateRoomCode();
    // Ensure unique room code
    while (rooms.has(roomCode)) {
        roomCode = generateRoomCode();
    }

    const roomData = {
        roomCode,
        players: [{ id: socketId, nickname, symbol: 'X' }],
        gameState: createInitialGameState(),
        scores: { X: 0, O: 0, D: 0 },
        playAgainVotes: new Set(),
        createdAt: Date.now()
    };

    rooms.set(roomCode, roomData);
    return roomData;
};

const joinRoom = (roomCode, nickname, socketId) => {
    const room = rooms.get(roomCode);
    if (!room) return { error: 'Room not found' };
    if (room.players.length >= 2) return { error: 'Room is full' };

    const symbol = room.players[0].symbol === 'X' ? 'O' : 'X';
    room.players.push({ id: socketId, nickname, symbol });

    return { room };
};

const getRoom = (roomCode) => rooms.get(roomCode);

const getRoomBySocketId = (socketId) => {
    for (const room of rooms.values()) {
        const player = room.players.find(p => p.id === socketId);
        if (player) return room;
    }
    return null;
};

const removePlayer = (socketId) => {
    for (const [roomCode, room] of rooms.entries()) {
        const playerIndex = room.players.findIndex(p => p.id === socketId);
        if (playerIndex !== -1) {
            const player = room.players[playerIndex];
            room.players.splice(playerIndex, 1);

            // If room empty, or last player left during a game, we might want to cleanup later
            // For now, return the room info and who left
            return { roomCode, room, player };
        }
    }
    return null;
};

const cleanupEmptyRooms = () => {
    const NOW = Date.now();
    const TIMEOUT = 5 * 60 * 1000; // 5 minutes
    for (const [roomCode, room] of rooms.entries()) {
        if (room.players.length === 0 && (NOW - room.createdAt > TIMEOUT)) {
            rooms.delete(roomCode);
        }
    }
};

// Run cleanup every minute
setInterval(cleanupEmptyRooms, 60000);

module.exports = {
    createRoom,
    joinRoom,
    getRoom,
    getRoomBySocketId,
    removePlayer
};
