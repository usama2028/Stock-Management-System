
import { Router } from "express";
import { verifyJwt } from "../middleware/auth.middleware.js";
import {
    addCustomer,
    getCustomerById,
    getCustomers,
    updateCustomer,
    deleteCustomer
} from "../controllers/customer.controller.js"

const router=Router()

router.use(verifyJwt)

router.route("/").post(addCustomer).get(getCustomers)
router.route("/:customerId").get(getCustomerById).put(updateCustomer).delete(deleteCustomer)

export default router