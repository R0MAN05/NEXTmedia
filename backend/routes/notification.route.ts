import express, {type Router} from "express";

import { protectRoute } from "../middleware/protectRoute.js";
import {getNotifications, deleteNotifications, deleteNotification} from "../controllers/notification.controller.js"


const router: Router = express.Router();

router.get("/", protectRoute, getNotifications);
router.delete("/", protectRoute, deleteNotifications);
router.delete("/:id", protectRoute, deleteNotification);

export default router;