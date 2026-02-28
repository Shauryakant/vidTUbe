import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/api-response.js";
import mongoose from "mongoose";
import { Comment } from "../models/comment.models.js";

const getCommentsOfVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "Invalid videoId");
  }
  const comments = await Comment.aggregate([
    {
      $match: {
        video: new mongoose.Types.ObjectId(videoId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "commentby",
        foreignField: "_id",
        as: "user",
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
        $addFields:{
            commentByUser:"$user.username",
            userAvatar:"$user.avatar"
        }
    },
    {
        $project:{
            commentByUser:1,
            userAvatar:1,
            content:1,
        }
    }
  ]);
  return res
    .status(200)
    .json(new ApiResponse(200, comments, "comments fetched successfully"));
});

const getCommentsOfPost = asyncHandler(async (req, res) => {

  const { postId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(postId)) {
    throw new ApiError(400, "Invalid postId");
  }

  const comments = await Comment.aggregate([

    {
      $match: {
        post: new mongoose.Types.ObjectId(postId),
      },
    },

    {
      $lookup: {
        from: "users",
        localField: "commentBy",
        foreignField: "_id",
        as: "user",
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
      $unwind: {
        path: "$user",
        preserveNullAndEmptyArrays: true
      }
    },

    {
      $addFields: {
        commentByUser: "$user.username",
        userAvatar: "$user.avatar"
      }
    },

    {
      $project: {
        content: 1,
        commentByUser: 1,
        userAvatar: 1,
        createdAt: 1
      }
    }

  ]);

  return res.status(200).json(
    new ApiResponse(200, comments, "Comments fetched successfully")
  );
});


const createCommentOnVideo=asyncHandler(async (req,res)=>{
    const {videoId}=req.params;
    const content=req.body.content;
    const commentBy=req.user._id;
    if (!mongoose.Types.ObjectId.isValid(videoId)) {
        throw new ApiError(400, "Invalid videoId");
    }
    const comment=await Comment.create({
        content,
        commentBy,
        video:videoId
    })
    if(!comment) {
        throw new ApiError(500, "error while creating comment");
    }
    return res
    .status(200)
    .json(new ApiResponse(200, {}, "comment made successfully"))

})

const createCommentOnPost=asyncHandler(async (req,res)=>{
    const {postId}=req.params;
    const content=req.body.content;
    const commentBy=req.user._id;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
        throw new ApiError(400, "Invalid postId");
    }
    const comment=await Comment.create({
        content,
        commentBy,
        post:postId
    })
    if(!comment) {
        throw new ApiError(500, "error while creating comment");
    }
    return res
    .status(200)
    .json(new ApiResponse(200, {}, "comment made successfully"))

})

const updateComment=asyncHandler(async (req,res)=>{
    const {commentId}=req.params;
    const content=req.body.content;
    const fetchedComment=await Comment.findOne({
        _id:commentId,
        commentBy:req.user._id
    })
    if(!fetchedComment) {
        throw new ApiError(400, "comment does not exist");
    }
    fetchedComment.content=content;
    await fetchedComment.save({ validateBeforeSave: false });
    return res
    .status(200)
    .json(new ApiResponse(200, {}, "comment updated successfully"))
    
})

const deleteComment=asyncHandler(async (req,res)=>{
    const {commentId}=req.params;
    const fetchedComment=await Comment.findOne({
        _id:commentId,
        commentBy:req.user._id
    })
    if(!fetchedComment) {
        throw new ApiError(400, "comment does not exist");
    }
    await Comment.findByIdAndDelete(fetchedComment._id)
    return res
    .status(200)
    .json(new ApiResponse(200, {}, "comment deleted successfully"))
})


export {
    getCommentsOfPost,
    getCommentsOfVideo,
    createCommentOnPost
    ,updateComment,
    deleteComment,
    createCommentOnVideo,
}
