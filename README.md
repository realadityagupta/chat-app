# 💬 Chat App — Real-Time MERN Chat Application

A full-stack, real-time one-on-one chat application built on the **MERN stack** (MongoDB, Express, React, Node.js) with **Socket.IO** for live messaging and online-presence tracking. Users can sign up, log in, chat with other users in real time, share images, see who's online, and customize the app's look with 30+ themes.

**Live demo:** https://chat-app-realtime-wjhn.onrender.com/

---

## 📌 What This Project Is

This is a personal/portfolio project demonstrating an end-to-end real-time messaging system — the kind of core feature behind apps like WhatsApp or Messenger, scaled down to its essentials: authentication, persistent chat history, live message delivery, online-status indicators, and image sharing.

It's split into two independently deployable pieces living in one repository:
- **`/backend`** — a Node.js/Express REST API + Socket.IO server
- **`/frontend`** — a React (Vite) single-page app

---

## ✨ Features

- **User authentication** — signup, login, logout using JWT stored in an `httpOnly` cookie (protects against XSS token theft).
- **Persistent sessions** — a `/auth/check` endpoint re-validates the JWT on page refresh so users stay logged in.
- **Real-time one-to-one messaging** — messages are delivered instantly via Socket.IO without page reloads.
- **Online user tracking** — the server keeps an in-memory map of connected users and broadcasts the online-user list whenever someone connects or disconnects.
- **Image sharing in chat** — images are uploaded to **Cloudinary** and the resulting URL is stored with the message.
- **Profile picture upload** — users can update their avatar, also stored via Cloudinary.
- **Chat sidebar with smart ordering** — shows the logged-in user (labeled "YOU"), then newly-registered users (most recent first), then a set of seeded demo users — so a fresh install never looks empty.
- **Persistent chat history** — every message is stored in MongoDB and reloaded when a conversation is reopened.
- **30+ UI themes** — powered by DaisyUI/Tailwind, switchable from a settings page and remembered via `localStorage`.
- **Responsive UI with loading skeletons** and toast notifications (`react-hot-toast`) for feedback on every action.

---

## 🤔 Why These Choices

- **MERN + Socket.IO**: MongoDB's document model maps naturally onto chat messages and user profiles; Express keeps the API layer thin; React handles a highly interactive UI; Socket.IO adds the persistent, bidirectional connection that HTTP request/response can't — which is essential for "instant" delivery and presence.
- **JWT in an `httpOnly` cookie** rather than `localStorage`: keeps the token inaccessible to client-side JavaScript, reducing XSS risk, while `sameSite: strict` mitigates CSRF.
- **Cloudinary for media**: avoids storing binary image data in MongoDB or managing local file storage/scaling — uploads return a CDN-backed URL instead.
- **Zustand for state management**: a much lighter alternative to Redux for the amount of global state this app needs (auth state, chat state, theme state), with far less boilerplate.
- **Vite** for the frontend build: fast dev server and optimized production builds.
- **Single repo, two apps**: simplifies development, while the root `package.json`'s `build` script still produces a single deployable unit (Express serves the built React app in production).

---

## 🧱 Tech Stack

### Backend
| Purpose | Technology |
|---|---|
| Runtime | Node.js (ES Modules) |
| Web framework | Express 5 |
| Real-time engine | Socket.IO |
| Database | MongoDB + Mongoose ODM |
| Auth | JSON Web Tokens (`jsonwebtoken`) + `httpOnly` cookies (`cookie-parser`) |
| Password hashing | bcryptjs |
| Media storage | Cloudinary |
| Config | dotenv |
| Dev tooling | nodemon |

### Frontend
| Purpose | Technology |
|---|---|
| UI library | React 19 |
| Build tool | Vite |
| Routing | React Router v7 |
| Global state | Zustand |
| HTTP client | Axios |
| Real-time client | socket.io-client |
| Styling | Tailwind CSS + DaisyUI (theme system) |
| Icons | lucide-react |
| Notifications | react-hot-toast |
| Linting | ESLint |

---

## 📋 Requirements

- **Node.js** v18+ and npm
- **MongoDB** instance (local or Atlas)
- **Cloudinary account** (for image uploads — free tier works)
- Environment variables (create a `.env` file inside `/backend`):

```env
PORT=5001
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
NODE_ENV=development

CLOUDINARY_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

### Setup & Run

```bash
# clone
git clone https://github.com/realadityagupta/chat-app.git
cd chat-app

# install backend deps
cd backend
npm install
npm run dev          # starts Express + Socket.IO on PORT (nodemon, dev mode)

# in a separate terminal — install & run frontend
cd ../frontend
npm install
npm run dev           # starts Vite dev server, default http://localhost:5173
```

### Production build (single command, from repo root)

```bash
npm run build   # installs both deps, builds the React app
npm start        # starts the backend, which also serves frontend/dist
```

In production, Express serves the built React bundle directly (`NODE_ENV=production`), so only one server/port is needed.

---

## 🏗️ Architecture & System Flow

### High-level architecture

```
┌─────────────────────────┐        HTTPS (REST, cookies)        ┌──────────────────────────┐
│                          │  ───────────────────────────────►  │                          │
│   React SPA (Vite)       │                                    │   Express API Server     │
│   - Zustand stores       │  ◄───────────────────────────────  │   - Auth routes          │
│   - React Router pages   │        JSON responses               │   - Message routes       │
│                          │                                    │   - JWT middleware       │
│                          │      WebSocket (Socket.IO)          │                          │
│                          │  ◄────────────────────────────►    │   Socket.IO server       │
└─────────────────────────┘                                    └────────────┬─────────────┘
                                                                             │
                                              ┌──────────────────────────────┼───────────────────────┐
                                              ▼                              ▼                        
                                     ┌─────────────────┐          ┌───────────────────┐
                                     │  MongoDB Atlas   │          │     Cloudinary      │
                                     │  Users, Messages │          │  Images / Avatars   │
                                     └─────────────────┘          └───────────────────┘
```

### Request/data flow

**1. Authentication flow**
1. User submits signup/login form → React `useAuthStore` calls `POST /api/auth/signup` or `/login`.
2. Express controller validates input, hashes password (signup) or compares hash (login) with bcrypt.
3. On success, `generateToken()` signs a JWT (`userId` payload, 7-day expiry) and sets it as an `httpOnly` cookie.
4. The client stores the returned user object in Zustand (`authUser`) and immediately opens a Socket.IO connection (`connectSocket()`), passing `userId` in the handshake query.
5. On every page load, `App.jsx` calls `checkAuth()` → `GET /api/auth/check`, which runs through the `protectRoute` middleware (verifies the JWT cookie, loads the user) to silently restore the session.

**2. Real-time messaging flow**
1. When a user opens a conversation, the frontend calls `GET /api/messages/:id` to load message history from MongoDB, and calls `subscribeToMessages()` to listen for a `"newMessage"` socket event.
2. Sending a message: `POST /api/messages/send/:id` → the controller optionally uploads an image to Cloudinary, saves the `Message` document (senderId, receiverId, text, image) to MongoDB, then looks up the receiver's live socket ID (from the server's in-memory `userSocketMap`) and emits `"newMessage"` directly to that socket — so the recipient sees it instantly with no polling.
3. The sender's own UI updates optimistically from the HTTP response; the receiver's UI updates from the socket event.

**3. Presence (online users) flow**
1. On every socket `"connection"`, the server records `userSocketMap[userId] = socket.id` and broadcasts `"getOnlineUsers"` (the list of connected user IDs) to all clients.
2. On `"disconnect"`, the entry is removed and the updated list is re-broadcast.
3. The frontend listens for `"getOnlineUsers"` and updates `onlineUsers` in `useAuthStore`, which the Sidebar/ChatHeader use to show green "online" dots.

### Module mapping (how the pieces connect)

```
backend/src/index.js               → entry point: wires middleware, mounts routes, starts server + DB connection
 ├─ lib/db.js                      → Mongoose connection to MongoDB
 ├─ lib/socket.js                  → Socket.IO server, userSocketMap, presence broadcast
 ├─ lib/cloudinary.js              → Cloudinary SDK config
 ├─ lib/utils.js                   → generateToken() → signs JWT, sets cookie
 ├─ middleware/auth.middleware.js  → protectRoute: verifies JWT, attaches req.user
 ├─ models/user.model.js           → User schema (email, fullName, password, profile)
 ├─ models/message.model.js        → Message schema (senderId, receiverId, text, image)
 ├─ routes/auth.route.js           → /api/auth/* → controllers/auth.controller.js
 └─ routes/message.route.js        → /api/messages/* → controllers/message.controller.js
                                        (uses lib/socket.js to emit "newMessage")

frontend/src/main.jsx              → mounts <App /> into the DOM
 └─ App.jsx                        → routes + auth bootstrap (checkAuth on load)
     ├─ store/useAuthStore.js      → auth state, socket connection, online users
     ├─ store/useChatStore.js      → messages, selected user, send/receive logic
     ├─ store/useThemeStore.js     → theme persisted to localStorage
     ├─ lib/axios.js               → pre-configured Axios instance (baseURL, credentials)
     ├─ pages/*                    → LoginPage, SignUpPage, HomePage, ProfilePage, SettingsPage
     └─ components/*               → Navbar, Sidebar, ChatContainer, ChatHeader, MessageInput, etc.
```

---

## 🗂️ Project Structure

```
chat-app/
├── backend/
│   └── src/
│       ├── controllers/    # auth.controller.js, message.controller.js
│       ├── lib/            # db, socket, cloudinary, utils (JWT)
│       ├── middleware/     # auth.middleware.js (protectRoute)
│       ├── models/         # user.model.js, message.model.js
│       ├── routes/         # auth.route.js, message.route.js
│       ├── seeds/          # user.seed.js (demo users for the sidebar)
│       └── index.js        # server entry point
├── frontend/
│   └── src/
│       ├── components/     # Sidebar, ChatContainer, Navbar, MessageInput, Skeletons...
│       ├── constants/       # THEMES list
│       ├── lib/             # axios instance, utils
│       ├── pages/           # Login, SignUp, Home, Profile, Settings
│       ├── store/           # Zustand stores (auth, chat, theme)
│       ├── App.jsx
│       └── main.jsx
└── package.json             # root build/start scripts for combined deployment
```

---

## 🔌 API Reference (summary)

| Method | Endpoint | Auth required | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | No | Create a new account |
| POST | `/api/auth/login` | No | Log in, set JWT cookie |
| POST | `/api/auth/logout` | No | Clear JWT cookie |
| PUT | `/api/auth/update-profile` | Yes | Upload/update profile picture |
| GET | `/api/auth/check` | Yes | Validate session, return current user |
| GET | `/api/messages/users` | Yes | Get sidebar user list (you, new users, seed users) |
| GET | `/api/messages/:id` | Yes | Get message history with a specific user |
| POST | `/api/messages/send/:id` | Yes | Send a text/image message to a user |

*(Socket events: `connection`, `disconnect`, `getOnlineUsers` (server→client broadcast), `newMessage` (server→client, targeted).)*

---

## 🔒 Security Notes

- Passwords are hashed with bcrypt (salt rounds: 10) — never stored in plain text.
- JWTs are stored in `httpOnly`, `sameSite=strict` cookies (and `secure` outside development) to reduce XSS/CSRF exposure.
- All chat and profile routes are gated behind `protectRoute` middleware, which independently re-verifies the JWT on every request.
- User responses never include the `password` field (explicitly excluded via `.select("-password")`).

---

## 🚀 Possible Future Improvements

- Group chats / channels instead of only one-to-one messaging
- Message read receipts and typing indicators
- Pagination/infinite scroll for long chat histories
- Push notifications for offline users
- Rate limiting and input sanitization hardening on the API

---

## 🏁 Conclusion

This project demonstrates a complete, production-shaped real-time chat system: secure cookie-based JWT authentication, a normalized MongoDB schema for users and messages, a WebSocket layer for instant delivery and live presence, and a polished, themeable React frontend backed by lightweight Zustand state management. It's structured so the same codebase can run as two separate dev servers locally or be built and served as a single Express app in production — making it a solid, deployable reference implementation of the core mechanics behind modern messaging apps.
