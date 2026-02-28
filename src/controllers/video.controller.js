import { asyncHandler } from "../utils/asyncHandler.js";
import { Video } from "../models/video.models.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import {
  deleteImageThroughUrl,
  uploadOnCloudinary,
} from "../utils/cloudinary.js";
import mongoose from "mongoose";

const publishVideo = asyncHandler(async (req, res) => {
  const videoPath = req.files?.video?.[0].path;
  const thumbnailPath = req.files?.thumbnail?.[0].path;
  const { description, title } = req.body;
  if (!(videoPath && thumbnailPath)) {
    throw new ApiError(400, "Upload video and thumbnail");
  }
  let videoCloud = await uploadOnCloudinary(videoPath);
  let thumbnailCloud = await uploadOnCloudinary(thumbnailPath);
  if (!videoCloud) {
    throw new ApiError(500, "Error uploading video on cloudinary");
  }
  if (!thumbnailCloud) {
    throw new ApiError(500, "Error uploading tuhmbnail on cloudinary");
  }
  try {
    const video = await Video.create({
      videoFile: videoCloud?.url || "",
      thumbnail: thumbnailCloud?.url || "",
      description,
      title,
      owner: req.user._id,
    });
    const createdVideo = await Video.findById(video._id).select("-duration");
    if (!createdVideo) {
      throw new ApiError(500, "Error while registering user");
    }
    return res
      .status(200)
      .json(new ApiResponse(200, "Successfully uploaded video", createdVideo));
  } catch (error) {
    console.log("error is:", error);
    if (videoCloud) {
      await deleteImageThroughUrl(videoCloud.url);
    }
    if (thumbnailCloud) {
      await deleteImageThroughUrl(thumbnailCloud.url);
    }
    throw error;
  }
});

const deleteVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const fetchedVideo = await Video.findOne({
    _id: videoId,
    owner: req.user._id,
  });
  if (!fetchedVideo) {
    throw new ApiError(400, "Video or user Does not exist");
  }
  let deletedVideo = await deleteImageThroughUrl(
    fetchedVideo.videoFile,
    "video"
  );
  if (deletedVideo.result !== "ok") {
    throw new ApiError(500, "Error while deleting video from cloudinary");
  }
  let deletedThumbnail = await deleteImageThroughUrl(fetchedVideo.thumbnail);
  if (deletedThumbnail.result !== "ok") {
    throw new ApiError(500, "Error while deleting thumbnail from cloudinary");
  }
  const deleted = await Video.findByIdAndDelete(videoId);
  if (!deleted) {
    throw new ApiError(500, "Error while deleting video from database");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, "Successfully deleted video"));
});

const getAllVideos = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    query = "",
    sortBy = "createdAt",
    sortType = "desc",
    userId = "",
  } = req.query;
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const skip = (pageNum - 1) * limitNum;
  const matchStage = {};

  // Search
  if (query) {
    matchStage.title = {
      $regex: query,
      $options: "i",
    };
  }
  if (userId && mongoose.Types.ObjectId.isValid(userId)) {
    matchStage.owner = new mongoose.Types.ObjectId(userId);
  }
  const result = await Video.aggregate([
    { $match: matchStage },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "owner",
      },
    },
    { $unwind: "$owner" },
    {
      $sort: {
        [sortBy]: sortType === "asc" ? 1 : -1,
      },
    },
    {
      $facet: {
        videos: [{ $skip: skip }, { $limit: limitNum }],
        totalCount: [{ $count: "count" }],
      },
    },
  ]);
  const videos = result[0].videos;
  const total = result[0].totalCount[0]?.count || 0;
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        success: true,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalVideos: total,
        videos,
      },
      "Successfully fetched videos"
    )
  );
});

const toggleAccessOfVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const fetchedVideo = await Video.findOne({
    _id: videoId,
    owner: req.user._id,
  });
  if (!fetchedVideo) {
    throw new ApiError(400, "error while finding video");
  }
  if (fetchedVideo.isPublished === true) {
    fetchedVideo.isPublished = false;
  } else {
    fetchedVideo.isPublished = true;
  }
  await fetchedVideo.save({ validateBeforeSave: false });
  return res
    .status(200)
    .json(new ApiResponse(200, `Successfully changed access of video to ${fetchedVideo.isPublished}`));
});

const changeInfoOfVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const fetchedVideo = await Video.findOne({
    _id: videoId,
    owner: req.user._id,
  });
  if (!fetchedVideo) {
    throw new ApiError(400, "error while finding video");
  }
  fetchedVideo.title = req.body.title;
  fetchedVideo.description = req.body.description;
  await fetchedVideo.save({ validateBeforeSave: false });
  return res
    .status(200)
    .json(new ApiResponse(200, "Successfully changed info of video "));
});

const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const fetchedVideo = await Video.findOne({
    _id: videoId,
  });
  if (!fetchedVideo) {
    throw new ApiError(400, "error while finding video");
  }
  if (fetchedVideo.isPublished !== true) {
    throw new ApiError(400, "It is a private video");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, fetchedVideo, "Successfully fetched Video "));
});

export {
  publishVideo,
  deleteVideoById,
  toggleAccessOfVideo,
  changeInfoOfVideo,
  getVideoById,
  getAllVideos,
};
