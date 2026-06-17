import { Router } from "express";
import { verifyJwt } from "../middleware/auth.middleware.js";
import { getDashboardStats } from "../controllers/dashboard.controller.js";

const router = Router();

router.use(verifyJwt);
router.route("/").get(getDashboardStats);

export default router;
