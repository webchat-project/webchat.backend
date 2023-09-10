class BaseResponse {
    
    constructor(body, error) {
        this.body = body
        this.error = error
    }
}
module.exports = BaseResponse;