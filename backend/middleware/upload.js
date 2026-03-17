// import multer from "multer";
// import fs from "fs";
// import path from "path";

// const questionDir = "uploads/questions";
// const optionDir = "uploads/options";

// if (!fs.existsSync(questionDir)) fs.mkdirSync(questionDir, { recursive: true });
// if (!fs.existsSync(optionDir)) fs.mkdirSync(optionDir, { recursive: true });

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     if (file.fieldname === "questionImage") cb(null, questionDir);
//     else cb(null, optionDir);
//   },
//   filename: (req, file, cb) => {
//     cb(null, Date.now() + "-" + file.originalname);
//   },
// });

// export const upload = multer({ storage });

import multer from "multer";
import path from "path";
import fs from "fs";

// create folders if not exist
const questionDir = "uploads/questions";
const optionDir = "uploads/options";

if (!fs.existsSync(questionDir)) fs.mkdirSync(questionDir, { recursive: true });
if (!fs.existsSync(optionDir)) fs.mkdirSync(optionDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "question_image") {
      cb(null, questionDir);
    } else if (file.fieldname === "option_images") {
      cb(null, optionDir);
    }
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

export const upload = multer({ storage });