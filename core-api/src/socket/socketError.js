const socketError =(code, next)=>{
    const error = new Error(code);
    error.data = { code }
    return next(error)
}

module.exports = {socketError};