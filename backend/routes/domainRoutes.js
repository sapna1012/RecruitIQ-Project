// import express from "express";
// import db from "../db.js";

// const router = express.Router();

// router.get("/", async (req, res) => {
//   const [rows] = await db.query("SELECT * FROM domains");
//   res.json(rows);
// });

// export default router;



import express from "express";
import db from "../db.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM domains");
    res.json(rows);
  } catch (error) {
    console.error("Domain Fetch Error:", error);
    res.status(500).json({ message: "Error fetching domains" });
  }
});

export default router;
