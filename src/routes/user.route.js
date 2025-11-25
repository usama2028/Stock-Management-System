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
router.route("/:userId").get(getUserById)

router.route("/logout").get(verifyJwt,logOutUser)
router.route("/password").patch(verifyJwt,changePassword)
router.route("/").get(verifyJwt,getUserInfo)
router.route("/profile").put(verifyJwt,updateProfile)
router.route("/status").patch(verifyJwt,changeStatus)
router.route("/refreshToken").post(refreshAccessToken)


export default router