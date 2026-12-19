# ChitChat

A real-time chat app with private messages, file sharing, and voice and video calls. It is a full-stack project built with React, Node.js, Socket.IO, MongoDB and WebRTC.

**Live app:** https://fastidious-lollipop-f9875b.netlify.app/

> The backend runs on a free server that sleeps when nobody uses it. The first visit may take 1 to 2 minutes to load.

![Chat on desktop](docs/screenshots/desktop-chat.png)

## Try it with the test users

| User | Email | Password |
| --- | --- | --- |
| 1 | `ranajitbangal01@gmail.com` | `r1234` |
| 2 | `online909exam@gmail.com` | `r1234` |

To see live messages and calls, log in as user 1 in your normal browser window and as user 2 in a private window or on your phone. Then search for the other person's username and say hello.

## Features

**Chat**
- Private one-to-one messages that arrive instantly, without a page refresh
- Saved message history, grouped by day
- Photos, videos and PDFs (PNG, JPEG, MP4, MPEG and PDF), up to 20 MB each
- Search for people by username
- Online status and last seen time
- Chat list with the latest message and an unread count

**Voice and video calls**
- Start a call from any chat with one tap
- Accept or decline incoming calls
- Mute the microphone or stop the video during a call
- A clear message when the other person is busy or offline

**Accounts**
- Sign up with a 6-digit code sent by email, valid for 10 minutes
- Log in with your email or username
- Reset a forgotten password through an email link
- Stay logged in after a page refresh

**Design**
- Works on desktop and mobile
- Light and dark mode, following your device setting

## Screenshots

### Desktop

**Landing page**

![Landing page on desktop](docs/screenshots/desktop-landing.png)

**Find someone by username**

![Searching for a user on desktop](docs/screenshots/desktop-search.png)

### Mobile

| Landing page | Sign up | Email code |
| :---: | :---: | :---: |
| <img src="docs/screenshots/mobile-landing.png" width="250" alt="Landing page on mobile"> | <img src="docs/screenshots/mobile-signup.png" width="250" alt="Sign up form on mobile"> | <img src="docs/screenshots/mobile-otp.png" width="250" alt="Entering the 6-digit email code on mobile"> |

| Chat | Incoming voice call | Video call, muted with video off |
| :---: | :---: | :---: |
| <img src="docs/screenshots/mobile-chat.png" width="250" alt="Chat on mobile"> | <img src="docs/screenshots/mobile-incoming-call.png" width="250" alt="Incoming voice call on mobile"> | <img src="docs/screenshots/mobile-video-call.png" width="250" alt="Video call on mobile with the microphone muted and the video off"> |

| Sign-up code email | Password reset email |
| :---: | :---: |
| <img src="docs/screenshots/mobile-otp-email.png" width="250" alt="Email with the 6-digit sign-up code"> | <img src="docs/screenshots/mobile-reset-email.png" width="250" alt="Email with the password reset link"> |

## Tech stack

| Part | Built with |
| --- | --- |
| Frontend | React, React Router, Vite, plain CSS |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Live messages | Socket.IO |
| Calls | WebRTC |
| Login and passwords | JWT, argon2 |
| Files | Multer, Cloudinary |
| Emails | Nodemailer |
| Hosting | Netlify (frontend), Render (backend), MongoDB Atlas (database) |

## How it works

### Messages

1. After login, the browser opens a Socket.IO connection using its JWT.
2. The server remembers which socket belongs to which username.
3. A new message is saved in MongoDB, then sent to both people straight away.
4. If the other person is offline, they see the message the next time they open the chat.

Files are uploaded to Cloudinary first. The message stores only the file's link.

### Calls

1. The caller's browser creates an **offer** and sends it through Socket.IO.
2. The other person accepts, and their browser sends back an **answer**.
3. The two browsers connect directly with WebRTC. Voice and video do not pass through the backend.

A public Google STUN server helps each browser find its own public address. There is no TURN server, so calls may not connect on some strict networks, such as office Wi-Fi.

## Run it locally

You need Node.js, a MongoDB database, a Cloudinary account, and a Gmail account with an app password for sending emails.

**1. Get the code**

```bash
git clone <repository-url>
cd Real-Time-chat-application
```

**2. Start the backend**

```bash
cd Backend
npm install
cp .env.example .env   # then fill in the values below
npm start
```

**3. Start the frontend in a second terminal**

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173.

### Environment variables

`Backend/.env`

| Variable | What it is |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Any long random text, used to sign logins |
| `PORT` | Backend port, for example `3300` |
| `NODE_MAILER_ADMIN_EMAIL` | Gmail address that sends the emails |
| `NODE_MAILER_ADMIN_PASS` | App password for that Gmail account |
| `CLOUDINARY_CLOUD_NAME` | From your Cloudinary dashboard |
| `CLOUDINARY_API_KEY` | From your Cloudinary dashboard |
| `CLOUDINARY_API_SECRET` | From your Cloudinary dashboard |
| `BACKEND_URL` | Used in password reset links, for example `http://localhost:3300` |
| `FRONTEND_URL` | Where users go after a password reset, for example `http://localhost:5173` |

`frontend/.env`

| Variable | What it is |
| --- | --- |
| `VITE_API_URL` | Backend address, for example `http://localhost:3300` |

## API

### REST endpoints

| Method | Path | What it does |
| --- | --- | --- |
| POST | `/users/register` | Create an account |
| POST | `/verify/verify-otp` | Confirm the email code |
| POST | `/verify/resend-otp` | Send a new code |
| POST | `/users/login` | Log in and get a JWT |
| POST | `/users/forgot_password` | Email a password reset link |
| GET | `/users/reset_password/:token` | Open the reset page |
| POST | `/users/reset_password/:token` | Save the new password |
| PATCH | `/users/update_profile_pic` | Change the profile picture (login required, no screen for it yet) |
| POST | `/upload/upload-multiple` | Upload up to 10 files (login required) |

### Socket.IO events

| Sent by | Event | What it does |
| --- | --- | --- |
| Browser | `search_user` | Search by username |
| Browser | `message_history` | Ask for the messages with one person |
| Browser | `sendPrivateMessage` | Send a message |
| Server | `loadUsers` | Chat list after connecting |
| Server | `user_search_results` | Search results |
| Server | `load_message_history` | Messages with one person |
| Server | `newPrivateMessage` | A new message |
| Server | `userOnline`, `userOffline` | Someone's status changed |
| Both | `call` | Call offer, answer or end |

## Project structure

```
Real-Time-chat-application/
├─ Backend/
│  ├─ configs/         # MongoDB, Cloudinary and Multer setup
│  ├─ controllers/     # What each route does
│  ├─ middlewares/     # Login check and file uploads
│  ├─ models/          # User, message and OTP schemas
│  ├─ routes/          # REST routes and Socket.IO events
│  ├─ public/          # Password reset page
│  └─ app.js           # Starts the server
├─ frontend/
│  ├─ src/
│  │  ├─ pages/        # One folder per page, with its .jsx and .css
│  │  ├─ components/   # Shared parts, including Call.jsx for calls
│  │  ├─ App.jsx       # Page routes and the logged-in user
│  │  ├─ api.js        # Backend address
│  │  └─ global.css    # Colors, fonts and buttons
│  └─ index.html
├─ docs/screenshots/   # Images in this README
└─ netlify.toml        # Frontend build settings
```
