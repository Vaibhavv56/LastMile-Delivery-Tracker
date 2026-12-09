import express from "express";

import {
    createRate,
    getAllRates,
    getRateById,
    updateRate,
    deleteRate,
    getAiPolicy,
    saveAiPolicy,
    resetAiPolicy,
    simulateAiPricing
} from "../controllers/rate.controller.js";

import { protect } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = express.Router();

router.use(protect);

router.get("/ai-policy", authorize("ADMIN"), getAiPolicy);
router.put("/ai-policy", authorize("ADMIN"), saveAiPolicy);
router.post("/ai-policy/reset", authorize("ADMIN"), resetAiPolicy);
router.post("/ai-simulate", authorize("ADMIN"), simulateAiPricing);

router.post("/", authorize("ADMIN"), createRate);

router.get("/", authorize("ADMIN", "CUSTOMER"), getAllRates);

router.get("/:id", authorize("ADMIN", "CUSTOMER"), getRateById);

router.put("/:id", authorize("ADMIN"), updateRate);

router.delete("/:id", authorize("ADMIN"), deleteRate);

export default router;