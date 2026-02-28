import { Router } from "express";
import { Healthcheck } from "../controllers/healthcheck.controller.js";

const router=Router()

router.route("/").get(Healthcheck)

export default router