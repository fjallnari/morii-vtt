import express from 'express';
import verifyToken from "../middleware/auth";
import verifyAdmin from '../middleware/adminAuth';
import ListUsersController from '../controllers/Routes/AdminAuth/ListUsersController';

const router = express.Router();

router.get("/api/admin/users", verifyToken, verifyAdmin, async (req, res) => {
    await new ListUsersController(req, res).handleRequest();
});

export default router;
