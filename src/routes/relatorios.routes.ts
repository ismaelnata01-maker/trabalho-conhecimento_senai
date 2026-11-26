import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

const periodoSchema = z.object({
  dataInicial: z.coerce.date(),
  dataFinal: z.coerce.date()
}).refine((d) => d.dataInicial <= d.dataFinal, {
  message: "A data inicial deve ser anterior ou igual à data final."
});

router.get("/movimentacoes", asyncHandler(async (req, res) => {
  const { dataInicial, dataFinal } = periodoSchema.parse(req.query);
  const fim = new Date(dataFinal);
  fim.setHours(23, 59, 59, 999);

  const [produtos, entradas, saidas] = await Promise.all([
    prisma.produto.findMany({ orderBy: { nome: "asc" } }),
    prisma.entrada.findMany({
      where: { data: { gte: dataInicial, lte: fim } },
      include: { produto: true }
    }),
    prisma.saida.findMany({
      where: { data: { gte: dataInicial, lte: fim } },
      include: { produto: true }
    })
  ]);

  const relatorio = produtos.map((produto) => {
    const entradasProduto = entradas.filter((m) => m.produtoId === produto.id);
    const saidasProduto = saidas.filter((m) => m.produtoId === produto.id);
    const totalEntradas = entradasProduto.reduce((s, m) => s + m.quantidade, 0);
    const totalSaidas = saidasProduto.reduce((s, m) => s + m.quantidade, 0);
    const financeiroEntradas = entradasProduto.reduce((s, m) => s + m.quantidade * m.valorUnitario, 0);
    const financeiroSaidas = saidasProduto.reduce((s, m) => s + m.quantidade * m.valorUnitario, 0);

    return {
      produto: produto.nome,
      unidadeMedida: produto.unidadeMedida,
      totalEntradas,
      totalSaidas,
      saldoNoPeriodo: totalEntradas - totalSaidas,
      valorFinanceiroEntradas: Number(financeiroEntradas.toFixed(2)),
      valorFinanceiroSaidas: Number(financeiroSaidas.toFixed(2)),
      saldoFinanceiro: Number((financeiroEntradas - financeiroSaidas).toFixed(2))
    };
  });

  res.json({
    periodo: { dataInicial, dataFinal: fim },
    totais: {
      valorEntradas: Number(relatorio.reduce((s, p) => s + p.valorFinanceiroEntradas, 0).toFixed(2)),
      valorSaidas: Number(relatorio.reduce((s, p) => s + p.valorFinanceiroSaidas, 0).toFixed(2))
    },
    produtos: relatorio
  });
}));

router.get("/maiores-saidas", asyncHandler(async (req, res) => {
  const { dataInicial, dataFinal } = periodoSchema.parse(req.query);
  const fim = new Date(dataFinal);
  fim.setHours(23, 59, 59, 999);

  const saidas = await prisma.saida.findMany({
    where: { data: { gte: dataInicial, lte: fim } },
    include: { produto: true }
  });

  const agrupado = new Map<string, {
    produto: string; unidadeMedida: string; quantidadeTotal: number; valorFinanceiroTotal: number
  }>();

  for (const saida of saidas) {
    const atual = agrupado.get(saida.produtoId) ?? {
      produto: saida.produto.nome,
      unidadeMedida: saida.produto.unidadeMedida,
      quantidadeTotal: 0,
      valorFinanceiroTotal: 0
    };
    atual.quantidadeTotal += saida.quantidade;
    atual.valorFinanceiroTotal += saida.quantidade * saida.valorUnitario;
    agrupado.set(saida.produtoId, atual);
  }

  res.json([...agrupado.values()]
    .map((item) => ({ ...item, valorFinanceiroTotal: Number(item.valorFinanceiroTotal.toFixed(2)) }))
    .sort((a, b) => b.quantidadeTotal - a.quantidadeTotal));
}));

router.get("/limites-estoque", asyncHandler(async (_req, res) => {
  const produtos = await prisma.produto.findMany({ orderBy: { nome: "asc" } });
  const abaixoDoMinimo = produtos.filter((p) => p.quantidadeAtual <= p.estoqueMinimo);
  const acimaDoMaximo = produtos.filter((p) => p.quantidadeAtual >= p.estoqueMaximo);
  res.json({ abaixoDoMinimo, acimaDoMaximo });
}));

export default router;
