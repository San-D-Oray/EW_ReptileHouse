import { Router } from "express";
import {
  createEquipment,
  listEquipment,
  updateEquipment
} from "../controllers/equipmentController.js";
import { requireAdmin, requireAuth } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/", listEquipment);
router.post("/", requireAuth, requireAdmin, createEquipment);
router.patch("/:id", requireAuth, requireAdmin, updateEquipment);

export default router;
