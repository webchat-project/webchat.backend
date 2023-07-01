const BaseResponse = require("../utils/BaseResponse");
const userController = require("../controllers/users");
const messageController = require("../controllers/messages")
const jwtTokenUtil = require("./jwtTokenUtil");

module.exports = {

    connection: (socket) => {

        console.log(`\nUser Connected: ${socket.id}`);

        const jwt = socket.handshake.query['jwt'];

        userController.setOnline(jwt, true)

        socket.on("joinChat", (data) => {
            socket.join(data); // data è il chatId
            console.log(`User with ID: ${socket.id} joined chat ${data} `);

        });

        // Evento di invio di un messaggio
        socket.on("sendMessage", async (data, callback) => {

            // Verifica il token dell'utente che invia il messaggio
            let response = jwtTokenUtil.verifyJWTTokenSocket(data.jwtToken)

            if (!response.error) {
                // Crea il messaggio
                response = await messageController.createMessage(data)
                if (!response.error) {
                    // Se non ci sono errori, emette l'evento di ricezione per l'altro utente della chat
                    socket.to(data.chatId).emit("receivedMessage", response)
                    // Risponde all'utente che ha inviato il messaggio per informarlo del corretto invio del messaggio
                    callback(new BaseResponse(null, null))
                } else {
                    // Non inviare il messaggio all'altro utente
                    // Risponde all'utente che ha inviato il messaggio per informarlo dell'errato invio del messaggio
                    callback(new BaseResponse(null, response.error))
                }
            }

        });

        // Evento di disconnessione dal server
        socket.on("disconnect", () => {

            console.log(`User Disconnected: ${socket.id}`);

            userController.setOnline(jwt, false)

        });
    }
}