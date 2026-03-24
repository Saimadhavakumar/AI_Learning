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

    // ----- ADAPTIVE LEARNING LOGIC START -----
    let userScore = 0;
    let totalScore = 0;
    let scoreCount = 0;

    if (task.topicId) {
        // Get latest quiz submission for this topic
        const quizSubmissions = await prisma.quizSubmission.findMany({
            where: { userId: userId, quiz: { topicId: task.topicId } },
            orderBy: { createdAt: 'desc' },
            take: 1
        });
        if (quizSubmissions.length > 0) {
            totalScore += quizSubmissions[0].score;
            scoreCount++;
        }

        // Get latest coding submission for this topic
        const codingSubmissions = await prisma.codingSubmission.findMany({
            where: { userId: userId, problem: { topicId: task.topicId } },
            orderBy: { createdAt: 'desc' },
            take: 1
        });
        if (codingSubmissions.length > 0) {
            totalScore += codingSubmissions[0].isPassed ? 100 : 0;
            scoreCount++;
        }
    }

    if (scoreCount > 0) {
        userScore = totalScore / scoreCount;
    } else {
        // Fallback or explicit override if no tasks strictly submitted
        userScore = 100;
    }

    const passed = userScore >= 70;
    const needsReview = userScore < 50;

    let finalStatus = passed ? TaskStatus.COMPLETED : (needsReview ? TaskStatus.NEEDS_REVIEW : TaskStatus.COMPLETED);

    // Mark current task
    const updatedTask = await prisma.userDailyTask.update({
        where: { id: taskId },
        data: { status: finalStatus },
    });

    // Update UserProgress Adjustments
    const userProgress = await prisma.userProgress.findUnique({
        where: { userTrackId: task.userTrackId }
    });

    if (userProgress) {
        let newLevel = userProgress.skillLevelAdjust;
        if (userScore > 90 && newLevel === DifficultyLevel.BEGINNER) newLevel = DifficultyLevel.INTERMEDIATE;
        else if (userScore > 90 && newLevel === DifficultyLevel.INTERMEDIATE) newLevel = DifficultyLevel.ADVANCED;
        else if (userScore < 40 && newLevel === DifficultyLevel.ADVANCED) newLevel = DifficultyLevel.INTERMEDIATE;
        else if (userScore < 40 && newLevel === DifficultyLevel.INTERMEDIATE) newLevel = DifficultyLevel.BEGINNER;

        await prisma.userProgress.update({
            where: { id: userProgress.id },
            data: { skillLevelAdjust: newLevel }
        });
    }

    if (passed) {
        // Find the next LOCKED task for the same userTrackId and UNLOCK it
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