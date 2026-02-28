import { Router } from "express";
import { checkToken } from "../middlewares/validate.middleware.js";
import { toggleLikeToComment,
    toggleLikeToVideo,
    toggleLikeToPost,
    getLikedVideos,
    countLikesOnVideo
} from "../controllers/like.controller.js";
const router=Router();
router.route("/toggle-like-video/:videoId").post(checkToken,toggleLikeToVideo);
router.route("/toggle-like-comment/:commentId").post(checkToken,toggleLikeToComment);
router.route("/toggle-like-post/:postId").post(checkToken,toggleLikeToPost);
router.route("/get-liked-video").post(checkToken,getLikedVideos);
router.route("/count-likeson-video/:videoId").post(checkToken,countLikesOnVideo);


export default router