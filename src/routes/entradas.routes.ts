import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

const entradaSchema = z.object({
  produtoId: z.string().min(1),
  quantidade: z.number().int().positive(),
  valorUnitario: z.number().finite().nonnegative().optional(),
  data: z.coerce.date().optional()
});

router.get("/", asyncHandler(async (_req, res) => {
  const entradas = await prisma.entrada.findMany({
    include: { produto: true },
    orderBy: { data: "desc" }
  });
  res.json(entradas);
}));

router.post("/", asyncHandler(async (req, res) => {
  const dados = entradaSchema.parse(req.body);
  const resultado = await prisma.$transaction(async (tx) => {
    const produto = await tx.produto.findUnique({ where: { id: dados.produtoId } });
    if (!produto) {
      const error = new Error("Produto não encontrado.");
      (error as Error & { status?: number }).status = 404;
      throw error;
    }

    const entrada = await tx.entrada.create({
      data: {
        produtoId: produto.id,
        quantidade: dados.quantidade,
        valorUnitario: dados.valorUnitario ?? produto.valorUnitario,
        ...(dados.data ? { data: dados.data } : {})
      }
    });
    const produtoAtualizado = await tx.produto.update({
      where: { id: produto.id },
      data: { quantidadeAtual: { increment: dados.quantidade } }
    });
    return { entrada, produto: produtoAtualizado };
  });

  res.status(201).json({ mensagem: "Entrada registrada com sucesso.", ...resultado });
}));

export default router;
