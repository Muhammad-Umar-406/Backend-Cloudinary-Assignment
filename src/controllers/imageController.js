const Image = require("../models/Image");
const { cloudinary } = require("../config/cloudinary");

// Helper: buffer ko Cloudinary pe upload karo
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "uploads", transformation: [{ width: 1000, crop: "limit" }] },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(buffer);
  });
};

// Upload image
const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No image file provided" });
    }

    const { title } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, message: "Title is required" });
    }

    // Cloudinary pe upload karo
    const result = await uploadToCloudinary(req.file.buffer);

    // MongoDB mein save karo
    const image = await Image.create({
      title,
      imageUrl: result.secure_url,   // Cloudinary URL
      cloudinaryId: result.public_id, // Cloudinary ID (delete ke liye)
    });

    res.status(201).json({
      success: true,
      message: "Image uploaded successfully",
      data: image,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all images
const getAllImages = async (req, res) => {
  try {
    const images = await Image.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: images.length, data: images });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single image by ID
const getImageById = async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) {
      return res.status(404).json({ success: false, message: "Image not found" });
    }
    res.status(200).json({ success: true, data: image });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete image
const deleteImage = async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) {
      return res.status(404).json({ success: false, message: "Image not found" });
    }

    // Cloudinary se delete karo
    await cloudinary.uploader.destroy(image.cloudinaryId);

    // MongoDB se delete karo
    await image.deleteOne();

    res.status(200).json({ success: true, message: "Image deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { uploadImage, getAllImages, getImageById, deleteImage };
