import { Router } from "express";
import trackService from "../services/track.service";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();


/*
Get all tracks
GET /api/tracks
*/
router.get(
    "/",
    authenticate,
    async (_req: any, res) => {
        try {
            const tracks = await trackService.getAllTracks();
            res.status(200).json({
                message: "Tracks retrieved successfully",
                data: tracks,
            });
        } catch (error: any) {
            res.status(500).json({
                message: error.message,
            });
        }
    }
);


/*
Create track
POST /api/tracks
*/
router.post(
    "/",
    authenticate,
    async (req: any, res) => {

        try {

            const track = await trackService.createTrack({
                title: req.body.title,
                description: req.body.description,
                durationInDays: req.body.durationInDays,
            });

            res.status(201).json(track);

        } catch (error: any) {

            res.status(500).json({
                message: error.message,
            });

        }

    }
);


/*
Enroll user
POST /api/tracks/enroll
*/
router.post(
    "/enroll",
    authenticate,
    async (req: any, res) => {

        try {

            const enrollment = await trackService.enrollUser({
                userId: req.user.id,
                trackId: req.body.trackId,
            });

            res.json(enrollment);

        } catch (error: any) {

            res.status(500).json({
                message: error.message,
            });

        }

    }
);

/*
Custom Enroll user dynamically
POST /api/tracks/custom-enroll
*/
router.post(
    "/custom-enroll",
    authenticate,
    async (req: any, res) => {
        try {
            const { title, durationInDays, isPlacementPrep } = req.body;
            if (!title) {
                return res.status(400).json({ message: "Course title is required" });
            }

            const enrollment = await trackService.customEnrollUser({
                userId: req.user.id,
                title,
                durationInDays: Number(durationInDays) || 30,
                isPlacementPrep: Boolean(isPlacementPrep)
            });

            res.json(enrollment);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }
);


export default router;