# Online Multiplayer Tic-Tac-Toe (X vs O)

A production-ready, real-time multiplayer Tic-Tac-Toe web game built with Node.js, Socket.IO, and vanilla JavaScript.

## 🚀 Features
- **VS Computer**: Challenge our AI agent with Easy, Medium, or Hard (Minimax) difficulty.
- **Local PvP**: Play with a friend on the same device.
- **Online Multiplayer**: Powered by Socket.IO for instant move synchronization across rooms.
- **Server-side Validation**: Online moves are validated on the server to prevent cheating.
- **Persistent Scores**: Track wins, losses, and draws during the session for all modes.
- **Modern UI**: Dark-themed responsive design with smooth CSS animations.

## 🛠️ Tech Stack
- **Backend:** Node.js, Express.js, Socket.IO
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Styling:** Custom CSS (Poppins & Orbitron Google Fonts)

## 📦 Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd tictactoe/backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment:**
   Create a `.env` file in the `backend/` directory:
   ```env
   PORT=3000
   CLIENT_URL=*
   ```

4. **Run the server:**
   - For development (with nodemon): `npm run dev`
   - For production: `npm start`

5. **Play:**
   Open `http://localhost:3000` in your browser.

## 🌐 Deployment

This app is ready to be deployed on platforms like **Railway** or **Render**.

### Deploy to Render.com
1. Connect your GitHub repository to Render.
2. Create a "Web Service".
3. Set the **Root Directory** to `tictactoe/backend`.
4. **Build Command:** `npm install`
5. **Start Command:** `npm start`
6. Add your environment variables in the Render dashboard.

## 📁 Project Structure
```text
tictactoe/
├── backend/
│   ├── src/
│   │   ├── gameLogic.js      # Move validation & win detection
│   │   ├── roomManager.js    # Room & player lifecycle
│   │   └── socketHandler.js  # Socket.IO event logic
│   ├── server.js             # Main entry point
│   ├── package.json
│   └── .env
├── frontend/
│   ├── css/
│   │   └── style.css         # Modern dark theme styles
│   ├── js/
│   │   ├── main.js           # Lobby logic & mode selection
│   │   ├── socket.js         # Online game synchronization
│   │   ├── bot.js            # Bot game loop
│   │   ├── local.js          # Local PvP logic
│   │   └── minimax.js        # AI move calculation
│   ├── index.html            # Lobby page
│   └── game.html             # Game board page
└── README.md
```

## 📸 Screenshots
*(Add screenshots here)*

## 📄 License
MIT
