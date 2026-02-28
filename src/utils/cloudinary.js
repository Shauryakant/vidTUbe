import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET, // Click 'View API Keys' above to copy your API secret
});
const getPublicIdFromUrl = (url) => {
  if (!url) return null;

  const cleanUrl = url.split("?")[0];
  const filename = cleanUrl.split("/").pop();
  return filename.split(".")[0];
};
const uploadOnCloudinary = async (locaFilePath) => {
  try {
    if (!locaFilePath) return null;
    const response = await cloudinary.uploader.upload(locaFilePath, {
      resource_type: "auto",
    });
    console.log("File uploaded on cloudinary. File src: " + response.url);
    fs.unlinkSync(locaFilePath);
    return response;
  } catch (error) {
    fs.unlinkSync(locaFilePath);
    console.log("Upload is Unsuccessfull");
    return null;
  }
};

const deleteFromCloudinary = async (publicId, resourceType = "image") => {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });

    console.log("deleted from cloudinary:", result);
    return result;
  } catch (error) {
    console.log("error deleting from cloudinary", error);
    return null;
  }
};


const deleteImageThroughUrl=async(publicUrl,type)=>{
  const publicId=getPublicIdFromUrl(publicUrl);
  if (!publicId) {
    console.error("Could not extract public ID from URL");
    return null;
  }
  return deleteFromCloudinary(publicId,type);
}

export { uploadOnCloudinary,deleteFromCloudinary ,deleteImageThroughUrl};
