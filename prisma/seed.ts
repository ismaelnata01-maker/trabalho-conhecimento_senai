import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.saida.deleteMany();
  await prisma.entrada.deleteMany();
  await prisma.produto.deleteMany();

  const produtos = await Promise.all([
    prisma.produto.create({ data: {
      codigo: "MAT-001", nome: "Papel A4", unidadeMedida: "resma",
      valorUnitario: 28.90, quantidadeAtual: 0, estoqueMinimo: 15, estoqueMaximo: 100
    }}),
    prisma.produto.create({ data: {
      codigo: "LIM-002", nome: "Detergente", unidadeMedida: "litro",
      valorUnitario: 6.50, quantidadeAtual: 0, estoqueMinimo: 10, estoqueMaximo: 80
    }}),
    prisma.produto.create({ data: {
      codigo: "EPI-003", nome: "Luva de proteção", unidadeMedida: "par",
      valorUnitario: 12.00, quantidadeAtual: 0, estoqueMinimo: 20, estoqueMaximo: 150
    }})
  ]);

  const entradas = [
    { produtoId: produtos[0].id, quantidade: 100, valorUnitario: 27.50, data: new Date("2026-11-10T10:00:00") },
    { produtoId: produtos[1].id, quantidade: 50, valorUnitario: 6.20, data: new Date("2026-11-11T10:00:00") },
    { produtoId: produtos[2].id, quantidade: 200, valorUnitario: 11.50, data: new Date("2026-11-12T10:00:00") }
  ];
  for (const entrada of entradas) {
    await prisma.entrada.create({ data: entrada });
    await prisma.produto.update({
      where: { id: entrada.produtoId },
      data: { quantidadeAtual: { increment: entrada.quantidade } }
    });
  }

  const saidas = [
    { produtoId: produtos[0].id, quantidade: 20, valorUnitario: 28.90, data: new Date("2026-11-13T09:00:00") },
    { produtoId: produtos[1].id, quantidade: 10, valorUnitario: 6.50, data: new Date("2026-11-14T09:00:00") },
    { produtoId: produtos[2].id, quantidade: 30, valorUnitario: 12.00, data: new Date("2026-11-15T09:00:00") }
  ];
  for (const saida of saidas) {
    await prisma.saida.create({ data: saida });
    await prisma.produto.update({
      where: { id: saida.produtoId },
      data: { quantidadeAtual: { decrement: saida.quantidade } }
    });
  }

  console.log("Seed concluído: 3 produtos, 3 entradas e 3 saídas.");
}

main()
  .catch((error) => { console.error(error); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
