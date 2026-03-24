const prisma = require("./config/db");

async function main() {
    const users = await prisma.user.findMany();
    console.log("Users:", users);
}

main()
    .catch(console.error)
    .finally(() => process.exit());