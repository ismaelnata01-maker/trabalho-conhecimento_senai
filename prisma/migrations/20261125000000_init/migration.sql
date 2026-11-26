CREATE TABLE "produtos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "codigo" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "unidadeMedida" TEXT NOT NULL,
    "valorUnitario" REAL NOT NULL,
    "quantidadeAtual" INTEGER NOT NULL DEFAULT 0,
    "estoqueMinimo" INTEGER NOT NULL DEFAULT 0,
    "estoqueMaximo" INTEGER NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "entradas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "produtoId" TEXT NOT NULL,
    "quantidade" INTEGER NOT NULL,
    "valorUnitario" REAL NOT NULL,
    "data" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "entradas_produtoId_fkey" FOREIGN KEY ("produtoId") REFERENCES "produtos" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "saidas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "produtoId" TEXT NOT NULL,
    "quantidade" INTEGER NOT NULL,
    "valorUnitario" REAL NOT NULL,
    "data" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "saidas_produtoId_fkey" FOREIGN KEY ("produtoId") REFERENCES "produtos" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "produtos_codigo_key" ON "produtos"("codigo");
CREATE INDEX "entradas_produtoId_data_idx" ON "entradas"("produtoId", "data");
CREATE INDEX "saidas_produtoId_data_idx" ON "saidas"("produtoId", "data");

CREATE VIEW vw_estoque AS
SELECT
  p.id AS produto_id,
  p.codigo AS codigo,
  p.nome AS produto,
  p.unidadeMedida AS unidade_medida,
  p.quantidadeAtual AS quantidade,
  p.valorUnitario AS valor_unitario,
  ROUND(p.quantidadeAtual * p.valorUnitario, 2) AS valor_total,
  p.estoqueMinimo AS estoque_minimo,
  p.estoqueMaximo AS estoque_maximo,
  CASE
    WHEN p.quantidadeAtual <= p.estoqueMinimo THEN 'ABAIXO_DO_MINIMO'
    WHEN p.quantidadeAtual >= p.estoqueMaximo THEN 'ACIMA_DO_MAXIMO'
    ELSE 'NORMAL'
  END AS situacao
FROM produtos p;
