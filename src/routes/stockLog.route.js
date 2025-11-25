
import { Router } from "express";
import {
    addStockLog,
    removeStock,
    getStockLogs
} from "../controllers/stockLog.controller.js"
import {verifyJwt} from "../middleware/auth.middleware.js"

const router=Router()

router.use(verifyJwt)

router.route("/in").post(addStockLog)
router.route("/out").post(removeStock)
router.route("/").get(getStockLogs)


export default router