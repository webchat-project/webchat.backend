const jsonwebtoken = require('jsonwebtoken');
const BaseResponse = require('../utils/BaseResponse');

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
            return res.status(401).send(new BaseResponse(null, 'Not authenticated!'))
        } else {
            const jwtToken = req.headers.authorization.slice(7);
            jsonwebtoken.verify(jwtToken, process.env.PRIVATE_KEY, (err, decode) => {
                if (err) {
                    return res.status(401).send(new BaseResponse(null, err.message))
                } else {
                    next();
                }
            })

        }
    },

    verifyJWTTokenSocket(jwtToken) {
        try {
            jsonwebtoken.verify(jwtToken, process.env.PRIVATE_KEY)
            return new BaseResponse(null, null)
        } catch (error) {
            return new BaseResponse(null, error.message)
        }

    },

    extractUserIdFromRequest(req) {
        const jwtToken = req.headers.authorization.slice(7);
        const userId = jsonwebtoken.decode(jwtToken).id;
        return userId;
    },

    extractUserIdFromJwtToken(jwtToken) {
        const userId = jsonwebtoken.decode(jwtToken).id;
        return userId;
    }
}