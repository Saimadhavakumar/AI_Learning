import { Request, Response } from "express";
import * as progressService from "../services/progress.service";

class ProgressController {
    async getProgress(req: any, res: Response) {
        try {
            const userId = req.user.id;
            const data = await progressService.getUserProgress(userId);
            res.json(data);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }
}

export default new ProgressController();
