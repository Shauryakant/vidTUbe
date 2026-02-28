import { Router } from "express";
import { upload } from "../middlewares/multer.middleware.js";
import { checkToken } from "../middlewares/validate.middleware.js";
import {
  changeInfoOfVideo,
  deleteVideoById,
  getAllVideos,
  getVideoById,
  publishVideo,
  toggleAccessOfVideo,
} from "../controllers/video.controller.js";
const router = Router();

router.route("/upload-video").post(
    checkToken,
  upload.fields([
    {
      name: "video",
      maxCount: 1,
    },
    {
      name: "thumbnail",
      maxCount: 1,
    },
  ]),
  publishVideo
);
router.route("/delete-video/:videoId").post(checkToken, deleteVideoById);
router.route("/toggle-access/:videoId").post(checkToken, toggleAccessOfVideo);
router.route("/change-info/:videoId").post(checkToken, changeInfoOfVideo);
router.route("/get-video/:videoId").post(checkToken, getVideoById);
router.route("/get-all-videos").post(checkToken, getAllVideos);


export default router;
