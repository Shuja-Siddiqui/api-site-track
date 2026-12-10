import { Router } from "express";
import { siteOpsAuth } from "../middleware";
import { sendSiteOpsResponse } from "../response";

const router = Router();
router.use(siteOpsAuth);

/** Legacy ST file API — not ported; use agreementData / dailyUpdate photos. */
router.all("*", (req, res) => {
  return sendSiteOpsResponse(req, res, {
    status: 410,
    message: "File API retired. Use /api/v1/agreementData or /api/v1/dailyUpdate/photos",
  });
});

export default router;
