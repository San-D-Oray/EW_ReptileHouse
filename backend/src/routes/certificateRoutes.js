import { Router } from "express";
import {
  downloadCertificatePdf,
  verifyCertificate
} from "../controllers/certificateController.js";

const router = Router();

router.get("/:number/pdf", downloadCertificatePdf);
router.get("/:number", verifyCertificate);

export default router;
