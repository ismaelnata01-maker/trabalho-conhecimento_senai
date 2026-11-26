import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

const saidaSchema = z.object({
  produtoId: z.string().min(1),
  quantidade: z.number().int().positive(),
  data: z.coerce.date().optional()
});

router.get("/", asyncHandler(async (_req, res) => {
  const saidas = await prisma.saida.findMany({
    include: { produto: true },
    orderBy: [{ data: "desc" }, { id: "desc" }]
  });
  res.json(saidas);
}));

router.post("/", asyncHandler(async (req, res) => {
  const dados = saidaSchema.parse(req.body);
  const resultado = await prisma.$transaction(async (tx) => {
    const produto = await tx.produto.findUnique({ where: { id: dados.produtoId } });
    if (!produto) {
      const error = new Error("Produto não encontrado.");
      (error as Error & { status?: number }).status = 404;
      throw error;
    }
    if (dados.quantidade > produto.quantidadeAtual) {
      const error = new Error(
        `Estoque insuficiente. Disponível: ${produto.quantidadeAtual} ${produto.unidadeMedida}.`
      );
      (error as Error & { status?: number }).status = 422;
      throw error;
    }

    const saida = await tx.saida.create({
      data: {
        produtoId: produto.id,
        quantidade: dados.quantidade,
        valorUnitario: produto.valorUnitario,
        ...(dados.data ? { data: dados.data } : {})
      }
    });
    const produtoAtualizado = await tx.produto.update({
      where: { id: produto.id },
      data: { quantidadeAtual: { decrement: dados.quantidade } }
    });
    return { saida, produto: produtoAtualizado };
  });

  res.status(201).json({ mensagem: "Saída registrada com sucesso.", ...resultado });
}));

export default router;
