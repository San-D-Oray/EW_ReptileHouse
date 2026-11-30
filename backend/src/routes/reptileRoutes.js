import { Router } from "express";
import {
  createReptile,
  getReptile,
  listReptiles,
  updateReptile
} from "../controllers/reptileController.js";
import {
  createCareRecord,
  listCareRecords
} from "../controllers/careRecordController.js";
import { requireAdmin, requireAuth } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/", listReptiles);
router.get("/:id/care-records", requireAuth, requireAdmin, listCareRecords);
router.post("/:id/care-records", requireAuth, requireAdmin, createCareRecord);
router.get("/:slug", getReptile);
router.post("/", requireAuth, requireAdmin, createReptile);
router.patch("/:id", requireAuth, requireAdmin, updateReptile);

export default router;
