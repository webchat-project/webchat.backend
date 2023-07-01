const sharp = require('sharp');
const Images = require('../models/images')

module.exports = {

    generateImages: async (file) => {

        const imageFile = await sharp(file.buffer).resize(1000, 1000).toBuffer();

        const image = await Images.create({ data: imageFile, contentType: file.mimetype })

        const thumbnailFile = await sharp(file.buffer).resize(300, 300).toBuffer();

        const thumbnail = await Images.create({ data: thumbnailFile, contentType: file.mimetype })

        return [image, thumbnail];
    },

    generateImage: async (file) => {

        const imageFile = await sharp(file.buffer).resize(500, null).toBuffer();

        return { data: imageFile, contentType: file.mimetype }

    }

}