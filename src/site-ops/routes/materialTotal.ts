import { Router } from "express";
import { siteOpsAuth } from "../middleware";
import { materialTotalService } from "../services/materialTotalService";

const router = Router();
router.use(siteOpsAuth);

router.post("/", materialTotalService.createOrUpdate);
router.get("/:id", materialTotalService.getBySiteId);
router.delete("/:id", materialTotalService.deleteBySiteId);

export default router;
