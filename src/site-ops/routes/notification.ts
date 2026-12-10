import { Router } from "express";
import { siteOpsAuth } from "../middleware";
import { sendSiteOpsResponse } from "../response";

const router = Router();
router.use(siteOpsAuth);

/** Minimal stubs so FE calls do not 404. Push notifications are no-ops. */
router.get("/last-notification/:userId", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "ok", data: [] }),
);
router.get("/notification-length/:userId", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "ok", data: { length: 0 } }),
);
router.post("/save-subscription", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "Subscription ignored (no-op)" }),
);
router.post("/check-subscription", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "ok", data: { subscribed: false } }),
);
router.post("/clear-user-notifications", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "ok" }),
);
router.post("/user-notifications", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" }),
);
router.post("/messages-notifications", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" }),
);
router.post("/site-create", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" }),
);
router.post("/request-create", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" }),
);
router.post("/stage", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" }),
);
router.post("/send-create-push-notification-to-user", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" }),
);
router.post("/send-update-push-notification-to-user", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" }),
);
router.post("/send-delete-push-notification-to-user", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" }),
);
router.put("/mark-read/:notificationId", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "ok" }),
);
router.put("/mark-all-read/:userId", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "ok" }),
);
router.delete("/clear-all/:userId", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "ok" }),
);
router.get("/:userId", (req, res) =>
  sendSiteOpsResponse(req, res, { status: 200, message: "ok", data: [] }),
);

export default router;
