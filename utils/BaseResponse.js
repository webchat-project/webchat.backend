class BaseResponse {
    
    constructor(body, error) {
        this.body = body
        this.error = error
    }

    // 
    print(){
        console.log("Risposta")
    }
}
module.exports = BaseResponse;