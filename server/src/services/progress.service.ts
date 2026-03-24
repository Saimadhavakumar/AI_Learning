import prisma from "../utils/prisma";

export const getUserProgress = async (userId: string) => {
    const progressRecords = await prisma.userProgress.findMany({
        where: { userId },
        include: {
            userTrack: {
                include: {
                    track: true,
                    dailyTasks: {
                        orderBy: { dayNumber: 'asc' }
                    }
                }
            }
        }
    });

    const recentQuizzes = await prisma.quizSubmission.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
            quiz: {
                include: { topic: true }
            }
        }
    });

    const recentCode = await prisma.codingSubmission.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
            problem: {
                include: { topic: true }
            }
        }
    });

    return {
        progress: progressRecords,
        recentActivity: {
            quizzes: recentQuizzes,
            coding: recentCode
        }
    };
};
