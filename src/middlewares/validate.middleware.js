import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import { User } from "../models/user.models.js";

export const checkToken = asyncHandler(async (req, res, next) => {
  const fetchedToken = req.cookies.accessToken||req.header("Authorization")?.replace("Bearer ","");
  if (!fetchedToken) {
    throw new ApiError(400, "Invalid access");
  }
  try {
    const decodedToken = jwt.verify(
      fetchedToken,
      process.env.ACCESS_TOKEN_SECRET
    );
    if (!decodedToken) {
      throw new ApiError(400, "Token decode failed");
    }
    const user = await User.findById(decodedToken._id).select(
      "-password -refreshToken"
    );
    if (!user) {
      throw new ApiError(400, "user not found");
    }
    req.user = user;
    next();
  } catch (error) {
    throw new ApiError(500,error?.message|| "JWT VERIFICATION FAILED");
  }
});
