import { Request, Response } from "express";
import { getTodayTask, completeTask } from "../services/task.service";

class TaskController {

    // GET /api/tasks/today
    async getTodayTask(req: any, res: Response): Promise<any> {
        try {
            const userId = req.user.id;
            const task = await getTodayTask(userId);

            if (!task) {
                return res.json({ message: "All tasks completed" });
            }

            res.json(task);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    // PATCH /api/tasks/:taskId/complete
    async completeTask(req: any, res: Response) {
        try {
            const userId = req.user.id;
            const { taskId } = req.params;

            const updatedTask = await completeTask(userId, taskId);

            res.json(updatedTask);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }
}

export default new TaskController();
