import { Router } from "express";
import { siteOpsAuth } from "../middleware";
import { productNominalsService } from "../services/productsService";

const router = Router();
router.use(siteOpsAuth);

router.post("/", productNominalsService.createProduct);
router.get("/", productNominalsService.getAllProducts);
router.get("/nominals", productNominalsService.listNominals);
router.get("/nominals/:id/skus", productNominalsService.listNominalSkus);
router.get("/procure-nominal-scope", productNominalsService.getProcureNominalScope);
router.get("/procure-product-scope", productNominalsService.getProcureProductScope);
/** Legacy ST payment helpers — no ST cashflow tables in Procure; return empty. */
router.get("/bill-products/:billId", productNominalsService.getBillProducts);
router.get(
  "/paid-products/:siteId/:productId",
  productNominalsService.getPaidProductsBySiteAndProduct,
);
router.get(
  "/last-purchased/:siteId/:productId",
  productNominalsService.getLastPurchased,
);
router.put("/:id", productNominalsService.updateProduct);
router.delete("/:id", productNominalsService.deleteProduct);

export default router;
