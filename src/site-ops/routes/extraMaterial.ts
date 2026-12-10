import { Router } from "express";
import { siteOpsAuth } from "../middleware";
import { extraMaterialService } from "../services/extraMaterialService";

const router = Router();
router.use(siteOpsAuth);

router.get("/:siteId", extraMaterialService.getExtraMaterialsBySite);

export default router;
