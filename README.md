English | [Italiano](README.it.md)

# WebChat – Backend

WebChat backend: a fast, responsive messaging app with real-time communication and a clean, intuitive interface.

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?logo=socketdotio&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?logo=jsonwebtokens&logoColor=white)

**Authors:** Eglantin Jani ([@eglantinjani](https://github.com/eglantinjani)), Salvatore Gesualdo ([@salvatoregesualdo](https://github.com/salvatoregesualdo)), Gledjan Meta ([@GledianMeta](https://github.com/GledianMeta))

**Period:** September 2023

## Context

Web app developed with my team for the **Web Fundamentals** course.

## Features

- Sign-up with email verification
- Login with email and password or with Google
- Real-time chat with text, emoji and images
- Contacts and friend requests
- Messages encrypted in the database
- Online status and last seen
- Code analysis with SonarQube

## Installation

Requirements: Node.js and MongoDB.

```bash
git clone https://github.com/webchat-project/webchat.backend.git
cd webchat.backend
npm install
cp .env.example .env
```

Fill in your values in `.env`.

## Usage

```bash
npm start
```

The server runs on `http://localhost:5000`. The interface is in [webchat.frontend](https://github.com/webchat-project/webchat.frontend).

## Data

MongoDB database with four collections: `Users`, `Chats`, `Messages` and `Images`. Messages are stored encrypted.

## Documentation

- [Security analysis report](report.pdf)

## Versions

| Branch | Content |
|---|---|
| [`main`](../../tree/main) | Final version |
| [`exam`](../../tree/exam) | Version presented at the exam |
| [`security`](../../tree/security) | Security review with SonarQube analysis |

## Structure

```
webchat.backend/
├── report.pdf          # security analysis
├── controllers/        # API logic
├── models/             # database schemas
├── routes/             # API routes
├── utils/              # JWT, Socket.io, images
├── sonar-project.properties
├── .env.example        # environment variables
└── index.js            # server entry point
```

## License

MIT
