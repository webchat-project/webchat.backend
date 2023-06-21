const jsonwebtoken = require('jsonwebtoken')

module.exports = {

    generateJWTToken(user) {
        return jsonwebtoken.sign(
            {
                email: user.email,
                id: user._id,
                exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24
            },
            process.env.PRIVATE_KEY,
            {
                algorithm: 'HS256'
            });
    },

    verifyJWTToken(req, res, next) {
        if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
            return res.status(401).send({ msg: 'Not authenticated!', status: false })
        } else {
            const jwtToken = req.headers.authorization.slice(7);
            jsonwebtoken.verify(jwtToken, process.env.PRIVATE_KEY, (err, decode) => {
                if (err) {
                    return res.status(401).send({ msg: err.message, status: false })
                } else {
                    next();
                }
            })

        }
    },

    extractUserIdFromJWTToken(req) {
        const jwtToken = req.headers.authorization.slice(7);
        const userId = jsonwebtoken.decode(jwtToken).id;
        return userId;
    }
}