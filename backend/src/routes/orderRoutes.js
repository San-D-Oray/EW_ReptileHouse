import { Router } from "express";
import {
  createOrder,
  listAllOrders,
  listMyOrders,
  updateOrderStatus
} from "../controllers/orderController.js";
import { requireAdmin, requireAuth } from "../middlewares/authMiddleware.js";

const router = Router();

router.use(requireAuth);
router.get("/mine", listMyOrders);
router.post("/", createOrder);
router.get("/", requireAdmin, listAllOrders);
router.patch("/:id", requireAdmin, updateOrderStatus);

export default router;
