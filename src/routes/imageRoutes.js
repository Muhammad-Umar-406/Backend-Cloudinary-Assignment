const express = require("express");
const router = express.Router();
const { upload } = require("../config/cloudinary");
const {
  uploadImage,
  getAllImages,
  getImageById,
  deleteImage,
} = require("../controllers/imageController");

// POST   /api/images        → Upload image
// GET    /api/images        → Get all images
// GET    /api/images/:id    → Get single image
// DELETE /api/images/:id    → Delete image

router.post("/", upload.single("image"), uploadImage);
router.get("/", getAllImages);
router.get("/:id", getImageById);
router.delete("/:id", deleteImage);

module.exports = router;
