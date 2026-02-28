import { Router } from "express";
import { checkToken } from "../middlewares/validate.middleware.js";
import {
  changeInfoOfPost,
  deletePostById,
  getPostById,
  publishPost,
} from "../controllers/post.controller.js";
const router = Router();
router.route("/publish-post").post(checkToken, publishPost);
router.route("/delete-post/:postId").post(checkToken, deletePostById);
router.route("/change-info-post/:postId").post(checkToken, changeInfoOfPost);
router.route("/get-post/:postId").get(checkToken, getPostById);

export default router;
