const fs = require('fs')
const path = require('path')
const jwt = require('jsonwebtoken')
const userController = require('../controllers/users')

const keysDir = path.join(__dirname, '..', 'keys')
const publicKey = fs.readFileSync(path.join(keysDir, 'public.pem'))

module.exports = {
    checkLogin: async function (req, res, next) {
        try {
            let token = req.headers.authorization;
            if (!token || !token.startsWith('Bearer')) {
                return res.status(401).send("ban chua dang nhap")
            }

            token = token.split(" ")[1];
            let result = jwt.verify(token, publicKey, { algorithms: ['RS256'] });

            // jwt.verify already checks expiration, just ensure user exists
            let user = await userController.FindUserById(result.id);
            if (!user) {
                return res.status(401).send("ban chua dang nhap")
            }

            req.user = user
            next()
        } catch (error) {
            return res.status(401).send("ban chua dang nhap")
        }
    }
}
