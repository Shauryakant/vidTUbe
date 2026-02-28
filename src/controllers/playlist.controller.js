import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/api-response.js";
import mongoose from "mongoose";
import { Playlist } from "../models/playlist.model.js";
import {Video} from "../models/video.models.js"

const createPlaylist=asyncHandler(async (req,res)=>{
    const {title,description}=req.body;
    const playlist=await Playlist.create({
        title,
        description,
        owner:req.user._id
    })
    if(!playlist) {
        throw new ApiError(500,"Something wrong while creating playlist");
    }
    return res
        .status(200)
        .json(
            new ApiResponse(200,playlist,"Successfully created playlist")
        )
})

const getUserPlaylist=asyncHandler(async (req,res)=>{
    const fetchedPlaylists=await Playlist.aggregate([
        {
            $match:{
                owner:new mongoose.Types.ObjectId(req.user._id)
            }
        },
        {
            $lookup:{
                from:"videos",
                localField:"video",
                foreignField:"_id",
                as:"videos"
            }
        }
    ])
    return res
        .status(200)
        .json(
            new ApiResponse(200,fetchedPlaylists,"Successfully created playlist")
        )
})

const addVideoToPlaylist=asyncHandler(async (req,res)=>{
    const {videoId,playlistId}=req.params;
    if(!videoId||!playlistId) {
        throw new ApiError(400,"Playlist and video id are required")
    }
    if(!mongoose.Types.ObjectId.isValid(videoId)||!mongoose.Types.ObjectId.isValid(playlistId)) {
        throw new ApiError(404,"Playlist or video id are not valid")
    }
    const videoExist=await Video.exists({_id:videoId});
    if(!videoExist) {
        throw new ApiError(404,"Video not found")
    }
    const addedVideo=await Playlist.findOneAndUpdate(
        {    
            owner:req.user._id,
            _id:playlistId
        },
        {
            $addToSet:{video:videoId}
        },
        {
            new:true
        }).populate("video");
    
    if(!addedVideo) {
        throw new ApiError(404,"Playlist not found or you are not owner")
    }
    return res
        .status(200)
        .json(
            new ApiResponse(200,addedVideo,"Successfully Added video to playlist")
        )
})

const removeVideoFromPlaylist=asyncHandler(async (req,res)=>{
    const {videoId,playlistId}=req.params;
    if(!videoId||!playlistId) {
        throw new ApiError(400,"Playlist and video id are required")
    }
    if(!mongoose.Types.ObjectId.isValid(videoId)||!mongoose.Types.ObjectId.isValid(playlistId)) {
        throw new ApiError(404,"Playlist or video id are not valid")
    }
    const videoExist=await Video.exists({_id:videoId});
    if(!videoExist) {
        throw new ApiError(404,"Video not found")
    }
    
    const deletedVideo=await Playlist.findOneAndUpdate(
        {    
            owner:req.user._id,
            _id:playlistId,
            video:new mongoose.Types.ObjectId(videoId)
        },
        {
            $pull:{video:videoId}
        },
        {
            new:true
        })
    
    if(!deletedVideo) {
        throw new ApiError(404,"Playlist not found or you are not owner or video not in playlist")
    }
    return res
        .status(200)
        .json(
            new ApiResponse(200,deletedVideo,"Successfully delted video from playlist")
        )
})

const deletePlaylist=asyncHandler(async (req,res)=>{
    const {playlistId}=req.params;
    const removedPlaylist=await Playlist.findByIdAndDelete(playlistId);
    if(!removedPlaylist) {
        throw new ApiError(404,"Playlist does not exist")
    }
    return res
        .status(200)
        .json(
            new ApiResponse(200,removedPlaylist,"Successfully deleted playlist")
        )
})

const updatePlaylist=asyncHandler(async (req,res)=>{
    const {playlistId}=req.params;
    const {title,description}=req.body;
    const updatePlaylist =await Playlist.findOneAndUpdate(
        {
            owner:req.user._id,
            _id:playlistId
        },
        {
            title,description
        },
        {
            new:true
        }
    );
    if(!updatePlaylist) {
        throw new ApiError(404,"Playlist does not exist or u are not the owner")
    }
    return res
        .status(200)
        .json(
            new ApiResponse(200,updatePlaylist,"Successfully updated playlist")
        )
})

const getUserPlaylistById=asyncHandler(async (req,res)=>{
    const {playlistId}=req.params;
    const fetchedPlaylists=await Playlist.aggregate([
        {
            $match:{
                _id:new mongoose.Types.ObjectId(playlistId)
            }
        },
        {
            $lookup:{
                from:"videos",
                localField:"video",
                foreignField:"_id",
                as:"videos"
            }
        }
    ])
    if(!fetchedPlaylists.length) {
        throw new ApiError(404,"Error while fetching play or it does not exist")
    }
    return res
        .status(200)
        .json(
            new ApiResponse(200,fetchedPlaylists,"Successfully fetched playlist")
        )
})

export {
    createPlaylist,
    getUserPlaylist,
    getUserPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
}