import { Router } from "express";
import authRoutes from "./authRoutes.js";
import certificateRoutes from "./certificateRoutes.js";
import careGuideRoutes from "./careGuideRoutes.js";
import equipmentRoutes from "./equipmentRoutes.js";
import orderRoutes from "./orderRoutes.js";
import reptileRoutes from "./reptileRoutes.js";

const router = Router();

router.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

router.use("/auth", authRoutes);
router.use("/certificates", certificateRoutes);
router.use("/reptiles", reptileRoutes);
router.use("/orders", orderRoutes);
router.use("/care-guides", careGuideRoutes);
router.use("/equipment", equipmentRoutes);

export default router;
