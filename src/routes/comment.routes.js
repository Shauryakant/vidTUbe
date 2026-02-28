import { Router } from "express";
import { checkToken } from "../middlewares/validate.middleware.js";
import { createCommentOnVideo,createCommentOnPost, getCommentsOfPost, getCommentsOfVideo, updateComment, deleteComment } from "../controllers/comment.controller.js";
const router=Router();
router.route("/get-comments-on-video/:videoId").post(checkToken,getCommentsOfVideo);
router.route("/get-comments-on-post/:postId").post(checkToken,getCommentsOfPost);
router.route("/create-comment-on-video/:videoId").post(checkToken,createCommentOnVideo);
router.route("/create-comment-on-post/:postId").post(checkToken,createCommentOnPost);
router.route("/update-comment/:commentId").post(checkToken,updateComment)
router.route("/delete-comment/:commentId").post(checkToken,deleteComment)

export default router