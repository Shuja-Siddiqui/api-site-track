import { Router } from "express";
import { siteOpsAuth } from "../middleware";
import { contractorDataService } from "../services/contractorDataService";

const router = Router();
router.use(siteOpsAuth);

router.post("/", contractorDataService.createOrUpdate);
router.get("/:id", contractorDataService.getBySiteId);
router.delete("/:id", contractorDataService.deleteBySiteId);

export default router;
