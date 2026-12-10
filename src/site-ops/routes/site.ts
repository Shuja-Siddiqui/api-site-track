import { Router } from "express";
import { siteOpsAuth } from "../middleware";
import { sitesService } from "../services/sitesService";

const router = Router();
router.use(siteOpsAuth);

router.get("/site-names", sitesService.getSitesWithOnlyName);
router.get("/assignees", sitesService.getAssignableUsers);
router.post("/", sitesService.create);
router.get("/", sitesService.getAll);
router.get("/:id", sitesService.getById);
router.patch("/:id/current-stage", sitesService.updateCurrentStage);
router.put("/:id", sitesService.update);
router.delete("/:id", sitesService.delete);

export default router;
