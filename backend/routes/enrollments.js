import express from "express";
import * as ctrl from "../controllers/enrollmentsController.js";
const router = express.Router();

router.get("/", ctrl.listEnrollments);
router.get("/:id", ctrl.getEnrollment);
router.post("/", ctrl.createEnrollment);
router.put("/:id", ctrl.updateEnrollment);
router.delete("/:id", ctrl.deleteEnrollment);

export default router;
