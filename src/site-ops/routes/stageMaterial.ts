import { Router } from "express";
import { siteOpsAuth } from "../middleware";
import { stageMaterialService } from "../services/stageMaterialService";

const router = Router();
router.use(siteOpsAuth);

router.post("/", stageMaterialService.createOrUpdate);
router.get("/:id", stageMaterialService.getBySiteId);
router.delete("/:id", stageMaterialService.deleteBySiteId);

export default router;
