import { Router } from "express";
import { verifyJwt } from "../middleware/auth.middleware.js";
import {
    createInvoice,
    getInvoiceById,
    getInvoices
} from "../controllers/invoice.controller.js";

const router = Router();

router.use(verifyJwt);

router.route("/")
    .post(createInvoice)      // Create an invoice
    .get(getInvoices);        // Get all invoices

router.route("/:invoiceId")
    .get(getInvoiceById);     // Get a specific invoice with items

export default router;
