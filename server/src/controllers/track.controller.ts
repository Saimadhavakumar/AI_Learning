import { Request, Response } from 'express';
import trackService from '../services/track.service';
import { CreateTrackDTO, EnrollTrackDTO } from '../interfaces/track.interface';

export class TrackController {

    async createTrack(req: Request, res: Response): Promise<void> {
        try {
            // In a real app, verify req.user.role === 'ADMIN'
            const data: CreateTrackDTO = req.body;
            const track = await trackService.createTrack(data);
            res.status(201).json({
                message: 'Track created successfully with AI generated roadmap',
                data: track
            });
        } catch (error: any) {
            res.status(500).json({ message: 'Error creating track', error: error.message });
        }
    }

    async getAllTracks(req: Request, res: Response): Promise<void> {
        try {
            const tracks = await trackService.getAllTracks();
            res.status(200).json({
                message: 'Tracks retrieved successfully',
                data: tracks
            });
        } catch (error: any) {
            res.status(500).json({ message: 'Error retrieving tracks', error: error.message });
        }
    }

    async enrollTrack(req: any, res: Response): Promise<void> {
        try {
            const userId = req.user.id; // Authenticated user
            const trackId = req.params.id;

            const enrollment = await trackService.enrollUser({ userId, trackId });

            res.status(201).json({
                message: 'Successfully enrolled in track and initialized Day 1 tasks',
                data: enrollment
            });
        } catch (error: any) {
            if (error.message.includes('already enrolled')) {
                res.status(409).json({ message: error.message });
            } else if (error.message === 'Track not found') {
                res.status(404).json({ message: error.message });
            } else {
                res.status(500).json({ message: 'Error enrolling in track', error: error.message });
            }
        }
    }
}

export default new TrackController();
