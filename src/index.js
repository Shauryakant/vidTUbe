import { app } from "./app.js";
import connectDB from "./db/index.js";
import dotenv from "dotenv"
dotenv.config({
    path: "./.env",
    quiet:true
})
const PORT = process.env.PORT ||8001;
connectDB()
    .then(() =>{
      app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      });
    }
    )
    .catch((err)=>{
      console.log("MONGODB CONNECTION ERROR",err)
    })

