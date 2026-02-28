import { Router } from "express";
import { checkToken } from "../middlewares/validate.middleware.js";
import { addVideoToPlaylist, createPlaylist, removeVideoFromPlaylist, getUserPlaylist, getUserPlaylistById, deletePlaylist, updatePlaylist } from "../controllers/playlist.controller.js";
const router=Router();
router.route("/create-playlist").post(checkToken,createPlaylist);
router.route("/get-user-playlist").post(checkToken,getUserPlaylist);
router.route("/get-playlist-by-id/:playlistId").post(checkToken,getUserPlaylistById);
router.route("/add-vid-to-playlist/:playlistId/:videoId").post( checkToken,addVideoToPlaylist);
router.route("/remove-vid-from-playlist/:playlistId/:videoId").post( checkToken,removeVideoFromPlaylist);
router.route("/delete-playlist/:playlistId").post( checkToken,deletePlaylist);
router.route("/update-playlist/:playlistId").post( checkToken,updatePlaylist);

export default router