import { Router } from "express";
import { loginAccount, registerAccount } from "../controllers/authController.js";

const router = Router();

router.post("/register", registerAccount);
router.post("/login", loginAccount);

export default router;
