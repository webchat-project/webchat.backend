const sharp = require('sharp');
const Images = require('../models/images')

module.exports = {

    generateImages: async (file) => {

        const image = await Images.create({ data: new Buffer.from(file.buffer, 'base64'), contentType: file.mimetype })

        const thumbnailFile = await sharp(file.buffer).resize(300, 300).toBuffer();

        const thumbnail = await Images.create({ data: thumbnailFile, contentType: file.mimetype })

        return [image, thumbnail];
    }

}