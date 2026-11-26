import "dotenv/config";
import { app } from "./app";
import { prisma } from "./config/prisma";

const port = Number(process.env.PORT) || 3333;

const server = app.listen(port, () => {
  console.log(`API de Controle de Almoxarifado rodando em http://localhost:${port}`);
});

async function shutdown() {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
