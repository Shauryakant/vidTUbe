import { Router } from "express";
import { checkToken } from "../middlewares/validate.middleware.js";
import { getSubscribedList, getUserChannelSubscribers, toggleSubsribeToChannel } from "../controllers/subscription.controller.js";
const router=Router()
router.route("/subscribe-to/:channel").post(checkToken,toggleSubsribeToChannel)

router.route("/get-subscribers/:channelId").post(checkToken,getUserChannelSubscribers);

router.route("/get-subscribed-channel").post(checkToken,getSubscribedList);

export default router