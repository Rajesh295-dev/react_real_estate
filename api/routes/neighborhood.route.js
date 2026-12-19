import express from "express";
import {
  getNeighborhood,
  validCoordinate,
} from "../lib/neighborhood.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const { lat, lon } = req.query;

  if (
    !validCoordinate(lat, 90) ||
    !validCoordinate(lon, 180)
  ) {
    return res.status(400).json({
      message: "Invalid property coordinates",
    });
  }

  try {
    const result = await getNeighborhood(
      Number(lat),
      Number(lon)
    );

    res.set("Cache-Control", "public, max-age=300");
    return res.json(result);
  } catch (error) {
    const status = error.status === 429 ? 429 : 503;

    res.set("Cache-Control", "no-store");
    res.set("Retry-After", "10");

    return res.status(status).json({
      message: "Neighborhood information is temporarily unavailable",
    });
  }
});

export default router;
