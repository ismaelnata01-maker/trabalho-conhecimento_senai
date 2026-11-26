import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

const produtoSchema = z.object({
  codigo: z.string().trim().min(1, "Informe o código."),
  nome: z.string().trim().min(2, "O nome deve ter pelo menos 2 caracteres."),
  unidadeMedida: z.string().trim().min(1, "Informe a unidade de medida."),
  valorUnitario: z.number().finite().nonnegative(),
  quantidadeInicial: z.number().int().nonnegative().default(0),
  estoqueMinimo: z.number().int().nonnegative().default(0),
  estoqueMaximo: z.number().int().positive()
}).refine((data) => data.estoqueMinimo <= data.estoqueMaximo, {
  message: "O estoque mínimo não pode ser maior que o máximo.",
  path: ["estoqueMinimo"]
});

router.get("/", asyncHandler(async (_req, res) => {
  const produtos = await prisma.$queryRaw`
    SELECT * FROM vw_estoque ORDER BY produto ASC
  `;
  res.json(produtos);
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const produto = await prisma.produto.findUnique({
    where: { id: String(req.params.id) },
    include: {
      entradas: { orderBy: { data: "desc" } },
      saidas: { orderBy: { data: "desc" } }
    }
  });
  if (!produto) {
    res.status(404).json({ erro: "Produto não encontrado." });
    return;
  }
  res.json(produto);
}));

router.post("/", asyncHandler(async (req, res) => {
  const dados = produtoSchema.parse(req.body);
  const { quantidadeInicial, ...produtoData } = dados;

  const produto = await prisma.$transaction(async (tx) => {
    const novoProduto = await tx.produto.create({
      data: { ...produtoData, quantidadeAtual: 0 }
    });

    if (quantidadeInicial > 0) {
      await tx.entrada.create({
        data: {
          produtoId: novoProduto.id,
          quantidade: quantidadeInicial,
          valorUnitario: dados.valorUnitario
        }
      });
      return tx.produto.update({
        where: { id: novoProduto.id },
        data: { quantidadeAtual: quantidadeInicial }
      });
    }
    return novoProduto;
  });

  res.status(201).json({ mensagem: "Produto cadastrado com sucesso.", produto });
}));

export default router;
