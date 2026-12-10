import { Router } from "express";
import { siteOpsAuth } from "../middleware";
import { stageService } from "../services/stageService";

const router = Router();
router.use(siteOpsAuth);

router.get("/plot-sizes", stageService.listPlotSizes);
router.post("/plot-sizes", stageService.createPlotSize);
router.put("/plot-sizes/:id", stageService.updatePlotSize);
router.delete("/plot-sizes/:id", stageService.deletePlotSize);

router.get("/", stageService.listStages);
router.post("/", stageService.createStage);
router.put("/:id", stageService.updateStage);
router.delete("/:id", stageService.deleteStage);
router.post("/:id/items", stageService.addStageItem);
router.post("/:id/items/bulk", stageService.addStageItemsBulk);
router.put("/:id/items/:itemId", stageService.updateStageItem);
router.delete("/:id/items/:itemId", stageService.deleteStageItem);

export default router;
