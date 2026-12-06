# 💬 Talkative – Real-Time Chat Application

A full-stack real-time messaging application built using the **MERN Stack** and **Socket.IO**. Talkative is designed to provide a modern messaging experience with user authentication, conversations, and real-time communication.

## ✨ Features

### 🔐 Authentication & Security
- User registration and login
- JWT-based authentication
- Password hashing using bcrypt
- Protected API routes
- Authentication middleware

### 💬 Messaging & Conversations
- Conversation management
- Message management
- MongoDB message persistence
- Real-time communication using Socket.IO
- REST API architecture

### 👤 User Management
- User profiles
- User-related API endpoints
- User authentication and authorization

### 🎨 User Interface
- Modern React interface
- Responsive chat dashboard
- Reusable UI components
- Context API for shared state management
- Custom React hooks
- Light and dark theme support

### ⚙️ Backend Features
- MVC architecture
- Centralized error-handling middleware
- File upload middleware
- MongoDB database integration
- Modular API routes

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Vite | Frontend development and build |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB | Database |
| Mongoose | Database modeling |
| Socket.IO | Real-time communication |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Axios | API requests |
| Tailwind CSS | Styling |
| Lucide React | Icons |

## 📂 Project Structure

```text
mern-chat-app/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── conversationController.js
│   │   ├── messageController.js
│   │   └── userController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── uploadMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Conversation.js
│   │   └── Message.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── conversationRoutes.js
│   │   ├── messageRoutes.js
│   │   └── userRoutes.js
│   │
│   ├── socket/
│   │   └── socketHandler.js
│   │
│   ├── utils/
│   │   └── generateToken.js
│   │
│   ├── uploads/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   ├── chat/
│   │   │   ├── common/
│   │   │   ├── profile/
│   │   │   └── sidebar/
│   │   │
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   └── package.json
│
├── .gitignore
└── README.md
```

## 🚀 Getting Started

Follow these instructions to run Talkative locally.

### 1. Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account
- Git

### 2. Clone the Repository

```bash
git clone https://github.com/DharneshBaala/mern-chat-app.git
```

Navigate into the project:

```bash
cd mern-chat-app
```

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the backend directory.

Copy the contents of `.env.example` and configure your values:

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5173
```

Replace the MongoDB connection string and JWT secret with your own values.

Start the backend development server:

```bash
npm run dev
```

The backend will run on:

```text
http://localhost:5000
```

### 4. Frontend Setup

Open another terminal from the project root.

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend development server:

```bash
npm run dev
```

Vite will display the local development URL, normally:

```text
http://localhost:5173
```

## 🔄 Application Architecture

Talkative follows a client-server architecture.

1. The React frontend provides the user interface.
2. Axios communicates with the Express REST API.
3. Express handles incoming requests through routes and controllers.
4. MongoDB stores application data using Mongoose models.
5. JWT middleware protects authenticated API endpoints.
6. Socket.IO provides real-time communication between connected clients.

## 🔒 Environment Variables & Security

- Never upload `.env` files to GitHub.
- Never expose MongoDB credentials.
- Use a strong and private JWT secret.
- Configure environment variables separately for development and production.
- Do not commit private API keys or passwords.

## 🧪 Testing

Before deployment, verify:

- User registration and login
- Authentication and protected routes
- User and conversation APIs
- Message creation and retrieval
- Socket.IO connections and messaging
- Database persistence
- Frontend and backend integration

## 🔮 Future Improvements

Potential enhancements include:

- Message read receipts
- Typing indicators
- Online and offline presence
- Group conversations
- Message reactions
- Push notifications
- Voice and video calling
- End-to-end encryption

## 👨‍💻 Author

**Dharnesh Baala**

Full Stack Developer | Aspiring Entrepreneur

- GitHub: [@DharneshBaala](https://github.com/DharneshBaala)
- Project: [Talkative – MERN Chat App](https://github.com/DharneshBaala/mern-chat-app)

---

⭐ If you find this project interesting, consider giving the repository a star!

**Built with ❤️ using the MERN Stack.**