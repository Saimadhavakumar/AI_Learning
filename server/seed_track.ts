import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const track = await prisma.track.create({
        data: {
            title: 'Full Stack Development',
            description: 'Learn modern web development from start to finish.',
        },
    });
    console.log('Created track:', track);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
