import mongoose from "mongoose";

const connectDB =async () => {
    try {
        const connectPoint=await mongoose.connect(`${process.env.MONGO_URL}`);
        console.log(`MongoDB connection established : ${connectPoint.connection.host} `); 
    } catch (error) {
        console.log(`MongoDb Connection error : ${error}`)
    }
}
export  default connectDB