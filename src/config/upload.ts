import multer from "multer";
import path from "path";
import { mkdir } from "fs/promises";
import { randomUUID } from "crypto";

const uploadDir = path.join(process.cwd(), "uploads", "reports");

const allowedTypes: Record<string, string> = {
    ".pdf": "application/pdf",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png"
};

const storage = multer.diskStorage({
    destination: async (req, file, cb) => {
        try {
            await mkdir(uploadDir, { recursive: true });
            cb(null, uploadDir);
        }
        catch (err) {
            cb(err as Error, uploadDir);
        }
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        cb(null, `${randomUUID()}${extension}`);
    }
});

const fileFilter: multer.Options["fileFilter"] = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if(allowedTypes[extension] !== file.mimetype){
        return cb(new Error("Only PDF, JPG, JPEG and PNG files are allowed"));
    }

    cb(null, true);
};

export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    }
});