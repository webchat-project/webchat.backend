const mongoose = require('mongoose')

const imageSchema = mongoose.Schema({

    data: Buffer,
    
    contentType: String
    
})

module.exports = mongoose.model("Images", imageSchema)