import prisma from "../../utils/prisma";

export class LearnerMemoryService {
  public static async getOrInitMemory(userId: string) {
    let memory = await prisma.learnerMemory.findUnique({
      where: { userId },
      include: { items: true },
    });

    if (!memory) {
      memory = await prisma.learnerMemory.create({
        data: { userId },
        include: { items: true },
      });
    }

    return memory;
  }

  public static async recordMisconception(userId: string, concept: string, description: string) {
    const memory = await this.getOrInitMemory(userId);

    const existing = memory.items.find((i) => i.concept === concept && i.type === "MISCONCEPTION");
    if (!existing) {
      await prisma.memoryItem.create({
        data: {
          learnerMemoryId: memory.id,
          type: "MISCONCEPTION",
          concept,
          description,
        },
      });
    }
  }

  public static async getMisconceptions(userId: string) {
    const memory = await this.getOrInitMemory(userId);
    return memory.items.filter((i) => i.type === "MISCONCEPTION");
  }
}
