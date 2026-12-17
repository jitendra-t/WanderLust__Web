// Image storage: Cloudinary when its keys are set, local disk otherwise.
// Local disk is fine for development and Docker (with a volume), but on hosts
// with an ephemeral filesystem (e.g. Render's free plan) uploads vanish on
// redeploy, so set the CLOUD_* variables there.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");

// Either CLOUDINARY_URL (cloudinary://key:secret@cloud_name, as shown in the
// Cloudinary dashboard) or the three separate CLOUD_* variables.
const hasCloudinaryUrl = /^cloudinary:\/\/[^:]+:[^@]+@.+/.test(process.env.CLOUDINARY_URL || "");
const useCloudinary = hasCloudinaryUrl || Boolean(
    process.env.CLOUD_NAME && process.env.CLOUD_API_KEY && process.env.CLOUD_API_SECRET
);

const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, "uploads"));
const ALLOWED = { "image/png": ".png", "image/jpeg": ".jpg" };

let cloudinary = null;
let storage;

if (useCloudinary) {
    cloudinary = require("cloudinary").v2;
    const { CloudinaryStorage } = require("multer-storage-cloudinary");
    // The SDK reads CLOUDINARY_URL by itself; otherwise use the CLOUD_* trio.
    if (!hasCloudinaryUrl) {
        cloudinary.config({
            cloud_name: process.env.CLOUD_NAME,
            api_key: process.env.CLOUD_API_KEY,
            api_secret: process.env.CLOUD_API_SECRET,
        });
    }
    cloudinary.config({ secure: true });
    storage = new CloudinaryStorage({
        cloudinary,
        params: {
            folder: process.env.CLOUD_FOLDER || "wanderlust_DEV",
            allowedFormats: ["png", "jpg", "jpeg"],
        },
    });
} else {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    storage = multer.diskStorage({
        destination: UPLOAD_DIR,
        filename: (req, file, cb) =>
            cb(null, crypto.randomBytes(12).toString("hex") + ALLOWED[file.mimetype]),
    });
}

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => cb(null, Boolean(ALLOWED[file.mimetype])),
});

// Turn multer's req.file into the { url, filename } stored on a listing.
function imageFromFile(file) {
    if (!file) return null;
    if (useCloudinary) return { url: file.path, filename: file.filename };
    return { url: `/uploads/${file.filename}`, filename: file.filename };
}

// Best-effort removal of a stored image (failed create, replaced or deleted listing).
// Only touches images this app stored (sample-data URLs are left alone).
async function removeImage(image) {
    if (!image || !image.filename || !image.url) return;
    const ours = useCloudinary ? image.url.includes("res.cloudinary.com") : image.url.startsWith("/uploads/");
    if (!ours) return;
    try {
        if (useCloudinary) await cloudinary.uploader.destroy(image.filename);
        else await fs.promises.unlink(path.join(UPLOAD_DIR, path.basename(image.filename)));
    } catch (err) {
        console.error("Could not remove image:", err.message);
    }
}

// A smaller preview for the edit form (Cloudinary can resize on the fly).
function thumbnailUrl(url) {
    if (url && url.includes("res.cloudinary.com")) return url.replace("/upload", "/upload/c_fill,w_250");
    return url;
}

module.exports = { useCloudinary, UPLOAD_DIR, upload, imageFromFile, removeImage, thumbnailUrl };
