import { Router } from "express";
import {
  createCareGuide,
  getCareGuide,
  listAdminCareGuides,
  listCareGuides,
  updateCareGuide
} from "../controllers/careGuideController.js";
import { requireAdmin, requireAuth } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/", listCareGuides);
router.get("/admin", requireAuth, requireAdmin, listAdminCareGuides);
router.post("/", requireAuth, requireAdmin, createCareGuide);
router.patch("/:id", requireAuth, requireAdmin, updateCareGuide);
router.get("/:slug", getCareGuide);

export default router;
