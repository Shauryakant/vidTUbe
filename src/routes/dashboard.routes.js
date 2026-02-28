import { Router } from "express";
import { checkToken } from "../middlewares/validate.middleware.js";
import {
  getAllVideosByChannel,
  getChannelStats,
} from "../controllers/dashboard.controller.js";
const router = Router();

router.route("/get-channel-stats/:channelId").post(checkToken, getChannelStats);

router
  .route("/get-all-videoby-channel/:channelId")
  .post(checkToken, getAllVideosByChannel);

export default router;
