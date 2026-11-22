import multer from 'multer'
import { v2 as cloudinary } from 'cloudinary'
import { CloudinaryStorage } from 'multer-storage-cloudinary'

const cloudinaryConfigured = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
)

if (cloudinaryConfigured) {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true,
    })
}

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])

const cloudinaryStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'bristo/avatars',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [{ width: 512, height: 512, crop: 'limit' }],
    },
})

const storage = cloudinaryConfigured ? cloudinaryStorage : multer.memoryStorage()

const upload = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, callback) => {
        if (!allowedTypes.has(file.mimetype)) {
            return callback(new Error('Solo se permiten imágenes JPG, PNG o WebP'))
        }
        callback(null, true)
    },
})

export { cloudinaryConfigured }
export default upload
