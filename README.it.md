[English](README.md) | Italiano

# WebChat – Backend

Backend WebChat, un'app di messaggistica veloce e responsive con comunicazione in tempo reale e un'interfaccia pulita e intuitiva.

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?logo=socketdotio&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?logo=jsonwebtokens&logoColor=white)

**Autori:** Eglantin Jani ([@eglantinjani](https://github.com/eglantinjani)), Salvatore Gesualdo ([@salvatoregesualdo](https://github.com/salvatoregesualdo)), Gledjan Meta ([@GledianMeta](https://github.com/GledianMeta))

**Periodo:** settembre 2023

## Contesto

Progetto sviluppato in team per il corso **Web Fundamentals**.

## Funzionalità

- Registrazione con verifica via email
- Login con email e password o con Google
- Chat in tempo reale con testo, emoji e immagini
- Contatti e richieste di amicizia
- Messaggi cifrati nel database
- Stato online e ultimo accesso
- Analisi del codice con SonarQube

## Installazione

Requisiti: Node.js e MongoDB.

```bash
git clone https://github.com/webchat-project/webchat.backend.git
cd webchat.backend
npm install
cp .env.example .env
```

Inserisci i tuoi valori in `.env`.

## Uso

```bash
npm start
```

Il server parte su `http://localhost:5000`. L'interfaccia è in [webchat.frontend](https://github.com/webchat-project/webchat.frontend).

## Dati

Database MongoDB con quattro collezioni: `Users`, `Chats`, `Messages` e `Images`. I messaggi sono salvati cifrati.

## Documentazione

- [Relazione dell'analisi di sicurezza](report.pdf)

## Versioni

| Branch | Contenuto |
|---|---|
| [`main`](../../tree/main) | Versione finale |
| [`exam`](../../tree/exam) | Versione presentata all'esame |
| [`security`](../../tree/security) | Revisione di sicurezza con analisi SonarQube |

## Struttura

```
webchat.backend/
├── report.pdf          # analisi di sicurezza
├── controllers/        # logica delle API
├── models/             # schemi del database
├── routes/             # rotte delle API
├── utils/              # JWT, Socket.io, immagini
├── sonar-project.properties
├── .env.example        # variabili d'ambiente
└── index.js            # avvio del server
```

## Licenza

MIT
