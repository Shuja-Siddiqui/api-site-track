import { Router } from "express";
import { siteOpsAuth } from "../middleware";
import { agreementDataService } from "../services/agreementDataService";

const router = Router();
router.use(siteOpsAuth);

router.post("/", agreementDataService.createOrUpdate);
router.get("/file/:fileId", agreementDataService.getFileById);
router.get("/:id", agreementDataService.getBySiteId);
router.delete("/:id/file", agreementDataService.deleteFileBySiteId);
router.delete("/:id", agreementDataService.deleteBySiteId);

export default router;
