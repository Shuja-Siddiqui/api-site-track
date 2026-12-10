import { Router } from "express";
import { productNominalsController } from "../controllers/productNominalsController";
import { authenticateToken } from "../middleware/auth";

const router = Router();
router.use(authenticateToken);

router.get("/", productNominalsController.list);
router.post("/", productNominalsController.create);
router.get("/:id/skus", productNominalsController.getSkus);
router.get("/:id", productNominalsController.getById);
router.put("/:id", productNominalsController.update);
router.delete("/:id", productNominalsController.remove);

export default router;
