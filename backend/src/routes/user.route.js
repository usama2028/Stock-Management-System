import { Router } from "express";
import { 
    loginUser,
    registerUser,
    changePassword,
    getUserInfo,
    updateProfile,
    changeStatus,
    getUserById,
    logOutUser,
    refreshAccessToken
} from "../controllers/user.controller.js";
import { verifyJwt } from "../middleware/auth.middleware.js";

const router=Router()

router.route("/signup").post(registerUser)
router.route("/logIn").post(loginUser)
router.route("/refreshToken").post(refreshAccessToken)

router.route("/logout").get(verifyJwt,logOutUser)
router.route("/password").patch(verifyJwt,changePassword)
router.route("/profile").put(verifyJwt,updateProfile)
router.route("/status").patch(verifyJwt,changeStatus)
router.route("/").get(verifyJwt,getUserInfo)
router.route("/:userId").get(verifyJwt,getUserById)


export default router