import { Router } from "express";
import { loginUser, registerUser, refreshAccessToken, logoutUser, changePassword, getCurrentUser, changeAvatarImage, getUserChannelProfile, getWatchHistory, changeCoverImage } from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { checkToken } from "../middlewares/validate.middleware.js";
const router=Router()

router.route("/register").post(
    upload.fields([
        {
            name:"avatar",
            maxCount:1
        },
        {
            name:"coverImage",
            maxCount:1
        }

    ]),registerUser
)
router.route("/login").post(loginUser)
router.route("/refresh-token").post( refreshAccessToken);
router.route("/logout").get(checkToken,logoutUser)
router.route("/change-password").patch(checkToken,changePassword)
router.route("/current-user").get(checkToken,getCurrentUser)


router.route("/change-avatar-image").post(checkToken,
    upload.single("avatar"),changeAvatarImage
)
router.route("/change-cover-image").patch(checkToken,
    upload.single("cover"),changeCoverImage
)
router.route("/:username").post(checkToken,getUserChannelProfile)
router.route("/get-watchhistory").post(checkToken,getWatchHistory)
export default router
