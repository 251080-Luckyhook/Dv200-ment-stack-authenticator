Creative Authentication System — Emoji Lock 🔐
Student Assignment: Formative Assessment 2
Due: 22 May 2026
Stack: MERN (MongoDB · Express · React · Node.js)

What this project does
This is a full-stack authentication system built with the MERN stack. Instead of a traditional text-only password, users secure their account with a dual-layer login — a regular password combined with a personal 4-emoji sequence chosen during registration. The emoji grid is shuffled on every login attempt, making it resistant to shoulder-surfing. All activity (registrations, logins, failed attempts) is tracked and displayed in a live dashboard.

Creative authentication method
Users pick 4 emojis from a grid of 20 during registration. The sequence is hashed with bcrypt and stored in MongoDB — just like a password, the original sequence is never saved in plain text. On login, a freshly shuffled grid is shown and the user must tap the same 4 emojis in the correct order. A wrong sequence triggers a shake animation and logs a failed attempt.

Tech stack
LayerTechnologyFrontendReact, React Router, AxiosBackendNode.js, ExpressDatabaseMongoDB Atlas, MongooseAuthbcrypt (hashing), JSON Web TokensActivity trackingCustom ActivityLog Mongoose model

Project structure
my-auth-app/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── ActivityLog.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── server.js
│   └── .env
└── frontend/
    └── src/
        └── App.js

How to run locally
1. Clone the repository
bashgit clone <your-repo-url>
cd my-auth-app
2. Set up the backend
bashcd backend
npm install
Create a .env file in the backend/ folder:
MONGO_URI=your_mongodb_atlas_connection_string
PORT=5000
JWT_SECRET=your_long_random_secret_string
Start the backend:
bashnpx nodemon server.js
You should see:
✅ MongoDB connected
🚀 Server running on http://localhost:5000
3. Set up the frontend
Open a second terminal:
bashcd frontend
npm install
npm start
The app opens at http://localhost:3000.
![alt text](image-1.png)
How to use the app

Go to http://localhost:3000 — you land on the Register page
Enter your email and password
Pick 4 emojis from the grid — remember the order
Click Create account
You are redirected to Login
Enter your email, password, and the same emoji sequence
On success, your Dashboard opens with a live activity log


API endpoints
MethodRouteDescriptionAuth requiredPOST/api/auth/registerCreate new user + hash emojiNoPOST/api/auth/loginVerify password + emoji, issue JWTNoGET/api/activity/mineFetch current user's activity logYes (JWT)

Security features

Passwords hashed with bcrypt (salt rounds: 10)
Emoji sequence hashed with bcrypt separately
JWT tokens expire after 7 days
Failed login attempts are logged with timestamp and IP
Protected routes reject requests without a valid token
Duplicate email registration is blocked

![alt text](image.png)
Dependencies
Backend
express · mongoose · bcrypt · jsonwebtoken · cors · dotenv · nodemon
Frontend
react · react-router-dom · axios

Evaluation criteria addressed
CriteriaHow it is metCreativity (30%)Emoji sequence grid — visual, memory-based, shuffled each timeFunctionality (25%)Full register, login, logout, and dashboard flowCode quality (20%)Modular routes, middleware, and models in separate filesSecurity / API (15%)bcrypt hashing, JWT auth, protected endpointsREADME + video (10%)This file + demo video

Demo Video
https://drive.google.com/drive/folders/1gXqxmu59mzHuRRh3SF4V71N0nLC89b1M?usp=sharing