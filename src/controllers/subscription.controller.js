import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/api-response.js";
import mongoose from "mongoose";
import { Subscription } from "../models/subsciption.model.js";

const toggleSubsribeToChannel = asyncHandler(async (req, res) => {
  const {channel} = req.params;
  const subscriber = req.user._id;
  const subs = await Subscription.findOne({ subscriber }, { channel });
  if (subs) {
    const unsubscribe = await Subscription.findByIdAndDelete(subs._id);
    if (!unsubscribe) {
      throw new ApiError(400, "Error while unsubscribing");
    }
    return res
      .status(200)
      .json(new ApiResponse(200, "Unsubscribed Successfully"));
  } else {
    const sub = await Subscription.create({
      subscriber,
      channel,
    });
    const createdSubscription = await Subscription.findById(sub._id);
    if (!createdSubscription) {
      throw new ApiError(400, "Error while subscribing");
    }
    return res
      .status(200)
      .json(
        new ApiResponse(200, "Subscribed Successfully", createdSubscription)
      );
  }
});

const getUserChannelSubscribers = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(channelId)) {
    throw new ApiError(400, "Invalid channelId");
  }
  const subscriber = await Subscription.aggregate([
    {
      $match: {
        channel: new mongoose.Types.ObjectId(channelId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "subscriber",
        foreignField: "_id",
        as: "subscriber",
        pipeline: [
          {
            $project: {
              username: 1,
            },
          },
        ],
      },
    },
    {
      $addFields: {
        subscriber: {
          $first: "$subscriber",
        },
      },
    },
    {
      $addFields: {
        subscriber: "$subscriber.username",
      },
    },
    {
      $project: {
        subscriber: 1,
      },
    },
  ]);
  return res
    .status(200)
    .json(new ApiResponse(200, subscriber, "subscribers fetched successfully"));
});

const getSubscribedList = asyncHandler(async (req, res) => {
  const  subscriberId  = req.user._id;
  if (!mongoose.Types.ObjectId.isValid(subscriberId)) {
    throw new ApiError(400, "Invalid channelId");
  }
  const channel = await Subscription.aggregate([
    {
      $match: {
        subscriber: new mongoose.Types.ObjectId(subscriberId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "channel",
        foreignField: "_id",
        as: "channel",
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
        channel: {
          $first: "$channel",
        },
      },
    },
    {
      $project: {
        channel: 1,
      },
    },
  ]);
  return res
    .status(200)
    .json(new ApiResponse(200, channel, "channels fetched successfully"));
});

export {
  toggleSubsribeToChannel,
  getUserChannelSubscribers,
  getSubscribedList,
};
