import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.models.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import {
  deleteFromCloudinary,
  deleteImageThroughUrl,
  uploadOnCloudinary,
} from "../utils/cloudinary.js";
import jwt, { decode } from "jsonwebtoken";
import mongoose from "mongoose";

const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(400, "User does not exist");
    }
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });
    return { accessToken, refreshToken };
  } catch (error) {
    console.log("error generating refresh and access token", error);
    throw new ApiError(500, "error generating refresh and access token");
  }
};

const registerUser = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body;
  if ([email, username, password].some((field) => field?.trim() === "")) {
    throw new ApiError(409, "All fields are required", []);
  }
  const existedUser = await User.findOne({
    $or: [{ username }, { email }],
  });
  if (existedUser) {
    throw new ApiError(409, "User Already Exist", []);
  }
  const avatarLocalPath = req.files?.avatar?.[0]?.path;
  const coverLocalPath = req.files?.coverImage?.[0]?.path;

  let avatarImage;
  try {
    avatarImage = await uploadOnCloudinary(avatarLocalPath);
    console.log(
      "successfully uploaded avatar image on cloudinary: ",
      avatarImage
    );
  } catch (error) {
    console.log("Error uploading avatar image", error);
    throw new ApiError(500, "failed to upload avatar Image");
  }

  let coverImage;
  try {
    coverImage = await uploadOnCloudinary(coverLocalPath);
    console.log(
      "successfully uploaded cover image on cloudinary: ",
      coverImage
    );
  } catch (error) {
    console.log("Error uploading cover image", error);
    throw new ApiError(500, "failed to upload coverImage");
  }
  console.log("avatarImage:", avatarImage);
  try {
    const user = await User.create({
      email,
      password,
      username: username.toLowerCase(),
      avatar: avatarImage?.url || "",
      coverImage: coverImage?.url || "",
    });

    const createdUser = await User.findById(user._id).select(
      "-password -refreshToken"
    );

    if (!createdUser) {
      throw new ApiError(500, "Problem in genarating user", []);
    }

    return res
      .status(200)
      .json(new ApiResponse(200, createdUser, "User Successfully Registered"));
  } catch (error) {
    if (avatarImage) {
      await deleteFromCloudinary(avatarImage.public_id);
    }
    if (coverImage) {
      await deleteFromCloudinary(coverImage.public_id);
    }
    throw error;
  }
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(400, "User does not exist");
  }
  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) {
    throw new ApiError(400, "Password is wrong");
  }
  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id
  );

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("refreshToken", refreshToken, options)
    .cookie("accessToken", accessToken, options)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        "User logged in successfully"
      )
    );
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  // catch the refresh token
  const incomingRefreshToken =
    req.cookies.refreshToken || req.body.refreshToken;
  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthorized access");
  }
  try {
    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );
    const user = await User.findById(decodedToken?._id);
    if (!user) {
      throw new ApiError(404, "User not found");
    }
    if (incomingRefreshToken !== user.refreshToken) {
      throw new ApiError(401, "Refresh Token not valid");
    }
    const { newAccessToken, newRefreshToken } =
      await generateAccessAndRefreshToken(user._id);
    const options = {
      httpOnly: true,
      secure: true,
    };
    return res
      .status(200)
      .cookie("accessToken", newAccessToken, options)
      .cookie("refreshToken", newRefreshToken, options)
      .json(
        new ApiResponse(
          200,
          { refreshToken: newRefreshToken, newAccessToken },
          "Access token refreshed successfully"
        )
      );
  } catch (error) {
    console.log("error is refreshing token");
    throw new ApiError(400, "error in refreshing token");
  }

  // verify the token
  //assign new
});

const logoutUser = asyncHandler(async (req, res) => {
  // const incomingRefreshToken =
  //   req.cookies.refreshToken || req.body.refreshToken;
  // if (!incomingRefreshToken) {
  //   throw new ApiError(401, "Unauthorized access");
  // }
  // const decodedToken = jwt.verify(
  //     incomingRefreshToken,
  //     process.env.REFRESH_TOKEN_SECRET
  //   );

  // const user = await User.findById(decodedToken?._id);
  // if (!user) {
  //   throw new ApiError(404, "User not found");
  // }
  // if (incomingRefreshToken !== user.refreshToken) {
  //   throw new ApiError(401, "Refresh Token not valid");
  // }
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        refreshToken: "",
      },
    },
    {
      new: true,
    }
  );
  const options = {
    httpOnly: true,
    secure: true,
  };
  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged out"));
});

const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "Fetched User Successfully"));
});

const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  //user fetch,verify password, change passsword
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(400, "User not found");
  }
  let isPasswordValid = await user.isPasswordCorrect(oldPassword);
  if (!isPasswordValid) {
    throw new ApiError(400, "WRONG OLD PASSWORD");
  }
  user.password = newPassword;
  await user.save({ validateBeforeSave: false });
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Changed Password successfully"));
});

const changeAvatarImage = asyncHandler(async (req, res) => {
  const avatarLocalPath = req.file?.path;
  if (!avatarLocalPath) {
    throw new ApiError(400, "Upload avatar file");
  }
  let avatarImage = await uploadOnCloudinary(avatarLocalPath);
  if (!avatarImage) {
    throw new ApiError(500, "Error in uploading avatar image file");
  }
  const user = await User.findById(req.body._id).select(
    "-password -refreshToken"
  );
  let previousavatarImageUrl = user.avatar;
  try {
    user.avatar = avatarImage.url;
    await user.save({ validateBeforeSave: true });
    let deleted = await deleteImageThroughUrl(previousavatarImageUrl);
    if (!deleted) {
      throw new ApiError(500, "Error deleting pic");
    }
  } catch (error) {
    user.avatar=previousavatarImageUrl;
    if (avatarImage) {
      await deleteFromCloudinary(avatarImage.public_id);
    }
    console.log("FILE:", req.file);
console.log("FILES:", req.files);

    throw new ApiError(
      500,
      error.message || "Error while changing avatar image"
    );
  }

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Avatar changed successfully"));
});

const changeCoverImage = asyncHandler(async (req, res) => {
  const coverLocalPath = req.file?.path;
  if (!coverLocalPath) {
    throw new ApiError(400, "Upload cover file");
  }
  let coverImage = await uploadOnCloudinary(coverLocalPath);
  if (!coverImage) {
    throw new ApiError(500, "Error in uploading coverr image file");
  }
  const user = await User.findById(req.body._id).select(
    "-password -refreshToken"
  );
  let previouscoverImageUrl = user.cover;
  try { 
    user.cover = coverImage.url;
    await user.save({ validateBeforeSave: true });
    let deleted = await deleteImageThroughUrl(previouscoverImageUrl);
    if (!deleted) {
      throw new ApiError(500, "Error deleting pic");
    }
  } catch (error) {
    user.cover=previouscoverImageUrl;
    if (avatarImage) {
      await deleteFromCloudinary(coverImage.public_id);
    }
    throw new ApiError(
      500,
      error.message || "Error while changing cover image"
    );
  }
});

const getUserChannelProfile = asyncHandler(async (req, res) => {
  const { username } = req.params;
  if (!username) {
    throw new ApiError(200, "username not found");
  }
  const channel = await User.aggregate([
    {
      $match: {
        username: username?.toLowerCase(),
      },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "channel",
        as: "subscribers",
      },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "subscriber",
        as: "subscribedTo",
      },
    },
    {
      $addFields: {
        subscriberCount: {
          $size: "$subscribers",
        },
        channelsSubsribedToCount: {
          $size: "$subscriberTo",
        },
        isSubscribed: {
          $cond: {
            if: { $in: [req.user?._id, "$subscribers.subscriber"] },
            then: true,
            else: false,
          },
        },
      },
    },
    {
      $project: {
        username: 1,
        email: 1,
        subscriberCount: 1,
        channelsSubsribedToCount: 1,
        avatar: 1,
        coverImage: 1,
      },
    },
  ]);

  // if (!channel?.length) {
  //   throw new ApiError(404, "Channel Does not exist");
  // }
  return res
    .status(200)
    .json(
      new ApiResponse(200, channel[0], "User channel fetched successfully")
    );
});

const getWatchHistory = asyncHandler(async (req, res) => {
  const user = await User.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(req.user._id),
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "watchHistory",
        foreignField: "_id",
        as: "watchHistory",
        pipeline: [
          {
            $lookup: {
              from: "user",
              localField: "owner",
              foreignField: "_id",
              as: "owner",
              pipeline: [
                {
                  $project: {
                    username: 1,
                    avatar: 1,
                  },
                },             
              ],
            }
          },
          { 
            $addFields: {
               owner:{
                $first:"owner"
               }
            }
          }
        ],
      },
    },
  ]);
  return res
     .status(200)
     .json(new ApiResponse(200,user[0]?.watchHistory,"Watch history fetched successfully"))
});



export {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
  getCurrentUser,
  changePassword,
  changeAvatarImage,
  changeCoverImage,
  getUserChannelProfile,
  getWatchHistory
};
