import { Router } from "express";
import { siteOpsAuth } from "../middleware";
import { dailyUpdateService } from "../services/dailyUpdateService";

const router = Router();
router.use(siteOpsAuth);

router.post("/", dailyUpdateService.upsertBySiteDate);
router.post("/issues", dailyUpdateService.upsertIssuesBySiteDate);
router.get("/issues/history", dailyUpdateService.getAllIssuesHistory);
router.get("/issues/:siteId/history", dailyUpdateService.getIssuesHistoryBySite);
router.get("/issues/:siteId", dailyUpdateService.getIssuesBySiteDate);
router.post("/site-progress", dailyUpdateService.upsertSiteProgressBySiteDate);
router.get("/site-progress/history", dailyUpdateService.getAllSiteProgressHistory);
router.get("/site-progress/:siteId/history", dailyUpdateService.getSiteProgressHistoryBySite);
router.get("/site-progress/:siteId", dailyUpdateService.getSiteProgressBySiteDate);
router.post("/photos", dailyUpdateService.uploadPhotos);
router.get("/photos/file/:id", dailyUpdateService.getPhotoFile);
router.get("/photos/gallery", dailyUpdateService.getPhotosGallery);
router.get("/photos/site/:siteId", dailyUpdateService.getPhotosBySite);
router.patch("/photos/:id/note", dailyUpdateService.updatePhotoCaption);
router.delete("/photos/:id", dailyUpdateService.deletePhoto);
router.get("/photos/:siteId", dailyUpdateService.getPhotosBySiteDate);
router.get("/:siteId/history", dailyUpdateService.getHistoryBySite);
router.get("/:siteId", dailyUpdateService.getBySiteDate);

export default router;
