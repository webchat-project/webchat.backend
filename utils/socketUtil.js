const BaseResponse = require("./BaseResponse");
const userController = require("../controllers/users");
const messageController = require("../controllers/messages")
const jwtTokenUtil = require("../auth/jwtTokenUtil");
const multer = require('multer');
const multerStorage = multer.memoryStorage();
const upload = multer({ storage: multerStorage, limits: { fileSize: 15 * 1024 * 1024, files: 1, fieldSize: 15 * 1024 * 1024 } });


module.exports = {

    connection: (socket) => {

        console.log(`\nUser Connected: ${socket.id}`);

        const jwt = socket.handshake.query['jwt'];

        userController.setOnline(jwt, true)

        socket.on("joinChat", (data) => {

            // Se era connesso ad una stanza si disconnette
            if (data.previousChatId) {
                socket.leave(data.previousChatId)
                console.log(`User with ID: ${socket.id} left chat ${data.previousChatId}`);
            }
            socket.join(data.id);
            console.log(`User with ID: ${socket.id} joined chat ${data.id}`);
        });


        // Evento di invio di un messaggio
        socket.on("sendMessage", async (data, callback) => {

            // Verifica il token dell'utente che invia il messaggio
            let response = jwtTokenUtil.verifyJWTTokenSocket(data.jwtToken)

            if (!response.error) {
                if (data.image) {
                    // Carica l'immagine
                    upload.single('image')(data, null, async (err) => {

                        // Se non ci sono errori nel caricamento dell'immagine, genera il messaggio
                        if (!err) {
                            response = await messageController.createMessage(data);
                            if (!response.error) {
                                // Se non ci sono errori nella generazione del messaggio, emette l'evento di ricezione per l'altro utente della chat
                                socket.to(data.chatId).emit("receivedMessage", response)
                                // Risponde all'utente che ha inviato il messaggio per informarlo del corretto invio del messaggio
                                callback(new BaseResponse(null, null))
                            } else {
                                // Non inviare il messaggio all'altro utente
                                // Risponde all'utente che ha inviato il messaggio per informarlo dell'errato invio del messaggio
                                callback(new BaseResponse(null, response.error))
                            }
                        } else {
                            // Non inviare il messaggio all'altro utente
                            // Risponde all'utente che ha inviato il messaggio per informarlo dell'errato invio del messaggio
                            callback(new BaseResponse(null, response.error))
                        }
                    })
                } else {
                    response = await messageController.createMessage(data);
                    if (!response.error) {
                        // Se non ci sono errori nella generazione del messaggio, emette l'evento di ricezione per l'altro utente della chat
                        socket.to(data.chatId).emit("receivedMessage", response)
                        // Risponde all'utente che ha inviato il messaggio per informarlo del corretto invio del messaggio
                        callback(new BaseResponse(null, null))
                    } else {
                        // Non inviare il messaggio all'altro utente
                        // Risponde all'utente che ha inviato il messaggio per informarlo dell'errato invio del messaggio
                        callback(new BaseResponse(null, response.error))
                    }
                }
            } else {
                // Non inviare il messaggio all'altro utente
                // Risponde all'utente che ha inviato il messaggio per informarlo dell'errato invio del messaggio
                callback(new BaseResponse(null, response.error))
            }

        });

        // Evento di disconnessione dal server
        socket.on("disconnect", () => {

            console.log(`User Disconnected: ${socket.id}`);

            userController.setOnline(jwt, false)

        });
    }
}