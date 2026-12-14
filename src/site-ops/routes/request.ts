import { Router } from "express";
import multer from "multer";
import { siteOpsAuth } from "../middleware";
import { fulfillmentService } from "../services/fulfillmentService";
import { requestsService } from "../services/requestsService";

const router = Router();
router.use(siteOpsAuth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

router.get("/sanitary-image/:id", requestsService.getSanitaryImage);
router.post(
  "/upload-sanitary-image",
  upload.single("image"),
  requestsService.uploadSanitaryImage,
);
router.post("/", requestsService.createRequests);
router.get("/", requestsService.getRequests);
router.post("/by-stage", requestsService.getRequestsByStageNameFromBody);
router.post("/site/:siteId/recalculate-usage", requestsService.recalculateSiteUsage);
router.get("/site/:siteId", requestsService.getRequestBySiteId);
router.get("/:id/fulfillments", fulfillmentService.listForRequest);
router.post(
  "/:id/fulfillments/complete",
  fulfillmentService.completeFromDirectDelivery,
);
router.get("/:id/dispatch-context", fulfillmentService.getDispatchContext);
router.get("/:id", requestsService.getRequestById);
router.put("/:id", requestsService.updateRequest);
router.delete("/:id", requestsService.deleteRequest);

export default router;
