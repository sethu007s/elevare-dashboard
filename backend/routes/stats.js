import express from "express";
const router = express.Router();
import { 
  getRegistrations, 
  getRevenue, 
  getCourseEnrollments 
} from "../controllers/statsController.js";

const router = express.Router();

router.get("/registrations", getRegistrations);
router.get("/revenue", getRevenue);
router.get("/course-enrollments", getCourseEnrollments);

// Mock DB data — Replace later with MongoDB/MySQL
router.get("/registrations", (req, res) => {
  res.json({
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    values: [120, 150, 180, 220, 200, 260],
  });
});

router.get("/revenue", (req, res) => {
  res.json({
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    values: [35000, 40000, 46000, 52000, 49000, 60000],
  });
});

router.get("/course-enrollments", (req, res) => {
  res.json({
    courses: ["Primavera P6", "MS Project", "PRA", "Power BI"],
    values: [40, 30, 25, 35],
  });
});

export default router;
