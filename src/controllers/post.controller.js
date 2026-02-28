import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/api-response.js";
import mongoose from "mongoose";
import { Post } from "../models/post.model.js";

const publishPost = asyncHandler(async (req, res) => {
  const { description, title } = req.body;
  if (!(description && title)) {
    throw new ApiError(400, "Provide details of description title");
  }
  const post = await Post.create({
    description,
    title,
    createdBy: req.user._id,
  });
  const createdPost = await Post.findById(post._id);
  if (!createdPost) {
    throw new ApiError(400, {}, "Error while creating post");
  }
  return res
      .status(200)
      .json(new ApiResponse(200, createdPost, "Post Successfully Registered"));

});

const deletePostById = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const fetchedPost = await Post.findOne({
    _id: postId,
    createdBy: req.user._id,
  });
  if (!fetchedPost) {
    throw new ApiError(400, "Post or user Does not exist");
  }
  const deleted = await Post.findByIdAndDelete(postId);
  if (!deleted) {
    throw new ApiError(500, "Error while deleting post from database");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, "Successfully deleted post"));
});

const changeInfoOfPost = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const fetchedPost = await Post.findOne({
    _id: postId,
    createdBy: req.user._id,
  });
  if (!fetchedPost) {
    throw new ApiError(400, "Post does not exist -wrong id");
  }
  fetchedPost.title = req.body.title;
  fetchedPost.description = req.body.description;
  await fetchedPost.save({ validateBeforeSave: false });
  return res
    .status(200)
    .json(new ApiResponse(200,fetchedPost,"Successfully changed info of video "));
});

const getPostById = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const fetchedPost = await Post.findOne({
    _id: postId
  })
  if (!fetchedPost) {
    throw new ApiError(400, "error while finding post");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, fetchedPost,"Successfully fetched Post "));
});



export {
    publishPost,
    deletePostById,
    changeInfoOfPost,
    getPostById
}
