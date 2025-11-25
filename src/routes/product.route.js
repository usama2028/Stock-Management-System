import { Router } from "express";
import {
    createProduct,
    getProductById,
    getProducts,
    deleteProduct,
    updateProduct
} from "../controllers/product.controller.js"
import { verifyJwt } from "../middleware/auth.middleware.js";

const router=Router()

router.use(verifyJwt)

router.route("/")
.post(createProduct)
.get(getProducts)

router.route("/:productId/")
.get(getProductById)
.patch(updateProduct)
.delete(deleteProduct)


export default router