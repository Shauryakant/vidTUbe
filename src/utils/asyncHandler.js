const asyncHandler=(userFunction) =>{
    return (req, res,next)=> {
        Promise.resolve(userFunction(req,res,next)).catch
        ((err)=>next(err))
}
}
export {asyncHandler}