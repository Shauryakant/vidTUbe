import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/api-response.js";
import mongoose from "mongoose";
import { Like } from "../models/like.models.js";

const toggleLikeToVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const user = req.user._id;
  const like = await Like.findOne({
    video: videoId,
    likedBy: user,
  });
  if (like) {
    const unlike = await Like.findByIdAndDelete(like._id);
    if (!unlike) {
      throw new ApiError(400, "Error while unliking video");
    }
    return res
      .status(200)
      .json(new ApiResponse(200, "Unliked  video Successfully"));
  } else {
    const liked = await Like.create({
      video: videoId,
      likedBy: user,
    });
    const createdLike = await Like.findById(liked._id);
    if (!createdLike) {
      throw new ApiError(400, "Error while liking video");
    }
    return res
      .status(200)
      .json(new ApiResponse(200, "video Liked Successfully", createdLike));
  }
});

const toggleLikeToPost = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const user = req.user._id;
  const like = await Like.findOne({
    post: postId,
    likedBy: user,
  });
  if (like) {
    const unlike = await Like.findByIdAndDelete(like._id);
    if (!unlike) {
      throw new ApiError(400, "Error while unliking post");
    }
    return res
      .status(200)
      .json(new ApiResponse(200, "Unliked Successfully post"));
  } else {
    const liked = await Like.create({
      post: postId,
      likedBy: user,
    });
    const createdLike = await Like.findById(liked._id);
    if (!createdLike) {
      throw new ApiError(400, "Error while liking post");
    }
    return res
      .status(200)
      .json(new ApiResponse(200, createdLike, "Liked post Successfully"));
  }
});

const toggleLikeToComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const user = req.user._id;
  const like = await Like.findOne({
    comment: commentId,
    likedBy: user,
  });
  if (like) {
    const unlike = await Like.findByIdAndDelete(like._id);
    if (!unlike) {
      throw new ApiError(400, "Error while unliking comment");
    }
    return res
      .status(200)
      .json(new ApiResponse(200, "Unliked Successfully comment"));
  } else {
    const liked = await Like.create({
      comment: commentId,
      likedBy: user,
    });
    const createdLike = await Like.findById(liked._id);
    if (!createdLike) {
      throw new ApiError(400, "Error while liking comment");
    }
    return res
      .status(200)
      .json(new ApiResponse(200, createdLike, "Liked comment Successfully"));
  }
});

const getLikedVideos = asyncHandler(async (req, res) => {
  const likedVideos = await Like.aggregate([
    {
      $match: {
        likedBy: new mongoose.Types.ObjectId(req.user._id),
        video: { $ne: null },
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "video",
        foreignField: "_id",
        as: "video",
        pipeline: [
          {
            $lookup: {
              from: "users",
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
            },
          },
          {
            $addFields: {
              owner: {
                $first: "$owner",
              },
            },
          },
        ],
      },
    },
    {
      $addFields: {
        video: { $first: "$video" },
      },
    },
    {
      $project: {
        video: 1,
      },
    },
  ]);
  return res
    .status(200)
    .json(
      new ApiResponse(200, likedVideos, "Liked veideos fetched Successfully")
    );
});

const countLikesOnVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const likes = await Like.aggregate([
    {
      $match: {
        video: new mongoose.Types.ObjectId(videoId),
      },
    },
    {
      $count: "Likes",
    },
  ]);
  return res
    .status(200)
    .json(
      new ApiResponse(200, likes[0].Likes, "Liked count fetched Successfully")
    );
});

export {
  toggleLikeToComment,
  toggleLikeToPost,
  toggleLikeToVideo,
  getLikedVideos,
  countLikesOnVideo,
};
