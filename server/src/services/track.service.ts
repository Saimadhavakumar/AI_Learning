import prisma from "../utils/prisma";
import aiService from "./ai.service";
import { createTasksFromRoadmap } from "./task.service";
import { CreateTrackDTO, EnrollTrackDTO } from "../interfaces/track.interface";

export class TrackService {

    /*
    Create track template (admin or system use)
    */
    async createTrack(data: CreateTrackDTO) {

        const track = await prisma.track.create({
            data: {
                title: data.title,
                description: data.description ?? null,
            },
        });

        return track;

    }


    /*
    Get all tracks
    */
    async getAllTracks() {

        return prisma.track.findMany({
            orderBy: {
                createdAt: "desc",
            },
        });

    }


    /*
    User enrolls in a track
    AI generates roadmap → stored → tasks created
    */
    async enrollUser(data: EnrollTrackDTO) {

        /*
        1. Check duplicate enrollment
        */
        const existing = await prisma.userTrack.findUnique({
            where: {
                userId_trackId: {
                    userId: data.userId,
                    trackId: data.trackId,
                },
            },
        });

        if (existing) {
            throw new Error("User already enrolled");
        }


        /*
        2. Verify track exists
        */
        const track = await prisma.track.findUnique({
            where: {
                id: data.trackId,
            },
        });

        if (!track) {
            throw new Error("Track not found");
        }


        /*
        3. Generate roadmap using AI
        */
        const roadmap = await aiService.generateRoadmap(
            track.title,
            30
        );

        if (!roadmap) {
            throw new Error("AI roadmap generation failed");
        }


        /*
        4. Store roadmap snapshot
        */
        const userTrack = await prisma.userTrack.create({
            data: {
                userId: data.userId,
                trackId: data.trackId,
                roadmap_json: roadmap as any,
                roadmapVersion: 1,
                status: "ACTIVE",
            },
        });


        /*
        5. Expand roadmap into daily tasks
        */
        await createTasksFromRoadmap(
            data.userId,
            userTrack.id,
            roadmap
        );


        return userTrack;

    }

    /*
    User enrolls by providing subject, duration, goal, level
    Creates the track, queries learner profile & diagnostic skill maps, and generates personalized roadmap
    */
    async customEnrollUser(data: { userId: string, title: string, durationInDays: number, goal?: string, level?: string, isPlacementPrep?: boolean }) {
        const profile = await prisma.learnerProfile.findUnique({
            where: { userId: data.userId },
        });

        const skills = await prisma.learnerSkill.findMany({
            where: { userId: data.userId, subject: data.title },
        });

        const skillMap: Record<string, number> = {};
        skills.forEach((s) => { skillMap[s.concept] = s.masteryScore; });

        const goal = data.goal || profile?.goal || (data.isPlacementPrep ? "PLACEMENT_PREPARATION" : "LEARN_FROM_SCRATCH");
        const level = data.level || profile?.declaredLevel || "COMPLETE_BEGINNER";

        const track = await prisma.track.create({
            data: {
                title: goal === "PLACEMENT_PREPARATION" ? `${data.title} (Placement Prep)` : data.title,
                description: `Custom ${data.durationInDays || 30}-day personalized learning track generated for goal: ${goal}.`,
            },
        });

        const roadmapAIService = (await import("../ai/services/roadmap-ai.service")).default;
        const roadmap = await roadmapAIService.generatePersonalizedRoadmap(
            data.userId,
            data.title,
            data.durationInDays || 30,
            goal,
            level,
            Object.keys(skillMap).length > 0 ? skillMap : undefined
        );

        if (!roadmap) {
            throw new Error("AI roadmap generation failed");
        }

        const userTrack = await prisma.userTrack.create({
            data: {
                userId: data.userId,
                trackId: track.id,
                roadmap_json: roadmap as any,
                roadmapVersion: 1,
                status: "ACTIVE",
            },
        });

        await createTasksFromRoadmap(
            data.userId,
            userTrack.id,
            roadmap
        );

        return userTrack;
    }


    /*
    Complete task
    */
    async completeTask(taskId: string, userId: string) {

        const task = await prisma.userDailyTask.findUnique({
            where: {
                id: taskId,
            },
        });

        if (!task) {
            throw new Error("Task not found");
        }

        if (task.userId !== userId) {
            throw new Error("Unauthorized");
        }


        const updatedTask = await prisma.userDailyTask.update({
            where: {
                id: taskId,
            },
            data: {
                status: "COMPLETED",
            },
        });


        return updatedTask;

    }

}

export default new TrackService();