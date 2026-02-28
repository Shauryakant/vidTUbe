import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/api-response.js";
import mongoose from "mongoose";
import { Subscription } from "../models/subsciption.model.js";
import { Video } from "../models/video.models.js";

const getChannelStats = asyncHandler(async (req, res) => {
  // TODO: Get the channel stats like total video views, total subscribers, total videos, total likes etc.
    const { channelId } = req.params;
  const videoStats = await Video.aggregate([
    {
      $match: {
        owner: new mongoose.Types.ObjectId(channelId),
      },
    },
    {
      $lookup: {
        from: "likes",
        localField: "_id",
        foreignField: "video",
        as: "likes",
      },
    },
    {
      $addFields: {
        likesCount: { $size: "$likes" },
      },
    },
    {
      $group: {
        _id: null,
        totalVideos: { $sum: 1 },
        totalViews: {
          $sum: "$views",
        },
        totalLikes: {
          $sum: "$likesCount",
        },
      },
    },
  ]);

  const subsCount = await Subscription.aggregate([
    {
      $match: {
        channel: new mongoose.Types.ObjectId(channelId),
      },
    },
    {
      $count: "subscriberCount",
    },
  ]);

  const stats = {
    totalVideos: videoStats[0].totalVideos,
    totalViews: videoStats[0].totalViews,
    totalLikes: videoStats[0].totalLikes,
    subsriberCount: subsCount[0].subsriberCount,
  };
  return res
    .status(200)
    .json(
      new ApiResponse(200, { stats }, "Channel stats fetched successfully")
    );
});

const getAllVideosByChannel = asyncHandler(async (req, res) => {
  // TODO: Get all the videos uploaded by the channel
  const { channelId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(channelId)) {
    throw new ApiError(400, "Invalid channel id");
  }
  const {
    page = 1,
    limit = 10,
    sortBy = "createdAt",
    sortType = "desc",
  } = req.query;
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const skip = (pageNum - 1) * limitNum;
  
  const allVideos = await Video.aggregate([
    {
      $match: {
        owner: new mongoose.Types.ObjectId(channelId),
      },
    },
    {
      $sort: {
        [sortBy]: sortType === "asc" ? 1 : -1,
      },
    },
    // 3️⃣ Paginate + count
    {
      $facet: {
        videos: [{ $skip: skip }, { $limit: limitNum }],
        totalCount: [{ $count: "count" }],
      },
    },
  ]);

  const videos = allVideos[0]?.videos || [];
  const total = allVideos[0]?.totalCount[0]?.count || 0;
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        videos,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalVideos: total,
      },
      "Channel videos fetched successfully"
    )
  );
});

export { getChannelStats, getAllVideosByChannel };
