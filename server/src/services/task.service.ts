import prisma from "../utils/prisma";
import { TaskStatus, DifficultyLevel } from "@prisma/client";

export const createTasksFromRoadmap = async (
    userId: string,
    userTrackId: string,
    roadmapJson: any
) => {
    // Determine userProgress to initialize
    await prisma.userProgress.create({
        data: {
            userId,
            userTrackId,
            overallScore: 0,
            topicsCompleted: 0,
            currentDay: 1,
            skillLevelAdjust: "BEGINNER"
        }
    });

    // Create Root Roadmap
    const dbRoadmap = await prisma.roadmap.create({
        data: { userTrackId }
    });

    let currentDayNumber = 1;

    // Iterate through modules and topics
    for (let mIndex = 0; mIndex < roadmapJson.modules.length; mIndex++) {
        const mod = roadmapJson.modules[mIndex];

        const dbModule = await prisma.module.create({
            data: {
                roadmapId: dbRoadmap.id,
                title: mod.moduleTitle,
                orderIndex: mIndex
            }
        });

        if (!mod.topics) continue;

        for (let tIndex = 0; tIndex < mod.topics.length; tIndex++) {
            const top = mod.topics[tIndex];

            const dbTopic = await prisma.topic.create({
                data: {
                    moduleId: dbModule.id,
                    title: top.topicTitle,
                    orderIndex: top.orderIndex || tIndex
                }
            });

            // Create a daily task pointing to this topic
            await prisma.userDailyTask.create({
                data: {
                    userId: userId,
                    userTrackId: userTrackId,
                    topicId: dbTopic.id,
                    dayNumber: currentDayNumber,
                    title: `Day ${currentDayNumber}: ${top.topicTitle}`,
                    description: `Complete the lesson on ${top.topicTitle} in ${mod.moduleTitle}. Read the explanation, pass the quiz, and conquer the coding challenge.`,
                    status: currentDayNumber === 1 ? TaskStatus.UNLOCKED : TaskStatus.LOCKED
                }
            });

            currentDayNumber++;
        }
    }
};

export const getTodayTask = async (userId: string) => {
    const task = await prisma.userDailyTask.findFirst({
        where: {
            userId: userId,
            status: TaskStatus.UNLOCKED,
        },
        select: {
            id: true,
            dayNumber: true,
            title: true,
            description: true,
            status: true,
            topic: {
                select: {
                    id: true,
                    title: true,
                },
            },
        },
        orderBy: {
            dayNumber: "asc",
        },
    });

    return task;
};

export const completeTask = async (userId: string, taskId: string) => {
    const task = await prisma.userDailyTask.findUnique({
        where: { id: taskId },
    });

    if (!task) throw new Error("Task not found");
    if (task.userId !== userId) throw new Error("Unauthorized access to complete this task");
    if (task.status === TaskStatus.COMPLETED) throw new Error("Task is already completed");

    let masteryScore = 100;
    let isPassed = true;

    if (task.topicId) {
        const { MasteryService } = await import("../learning/mastery/mastery.service");
        const { WeaknessDetectorService } = await import("../learning/mastery/weakness-detector.service");

        const record = await MasteryService.calculateTopicMastery(userId, task.topicId);
        masteryScore = record.masteryScore;
        isPassed = record.masteryScore >= 50;

        await WeaknessDetectorService.detectWeakness(userId, task.topicId);
    }

    const finalStatus = isPassed ? TaskStatus.COMPLETED : TaskStatus.NEEDS_REVIEW;

    const updatedTask = await prisma.userDailyTask.update({
        where: { id: taskId },
        data: { status: finalStatus },
    });

    const userProgress = await prisma.userProgress.findUnique({
        where: { userTrackId: task.userTrackId }
    });

    if (userProgress) {
        let newLevel = userProgress.skillLevelAdjust;
        if (masteryScore > 85 && newLevel === DifficultyLevel.BEGINNER) newLevel = DifficultyLevel.INTERMEDIATE;
        else if (masteryScore > 85 && newLevel === DifficultyLevel.INTERMEDIATE) newLevel = DifficultyLevel.ADVANCED;
        else if (masteryScore < 50 && newLevel === DifficultyLevel.ADVANCED) newLevel = DifficultyLevel.INTERMEDIATE;
        else if (masteryScore < 50 && newLevel === DifficultyLevel.INTERMEDIATE) newLevel = DifficultyLevel.BEGINNER;

        await prisma.userProgress.update({
            where: { id: userProgress.id },
            data: { skillLevelAdjust: newLevel }
        });
    }

    if (isPassed) {
        const nextTask = await prisma.userDailyTask.findFirst({
            where: {
                userTrackId: updatedTask.userTrackId,
                status: TaskStatus.LOCKED,
                dayNumber: updatedTask.dayNumber + 1,
            },
            orderBy: { dayNumber: "asc" },
        });

        if (nextTask) {
            await prisma.userDailyTask.update({
                where: { id: nextTask.id },
                data: { status: TaskStatus.UNLOCKED },
            });
        }
    }

    return updatedTask;
};