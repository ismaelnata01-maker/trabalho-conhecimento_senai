-- Script SQL equivalente ao banco de dados do projeto (SQLite).
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS produtos (
  id TEXT PRIMARY KEY,
  codigo TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  unidadeMedida TEXT NOT NULL,
  valorUnitario REAL NOT NULL CHECK (valorUnitario >= 0),
  quantidadeAtual INTEGER NOT NULL DEFAULT 0 CHECK (quantidadeAtual >= 0),
  estoqueMinimo INTEGER NOT NULL DEFAULT 0 CHECK (estoqueMinimo >= 0),
  estoqueMaximo INTEGER NOT NULL CHECK (estoqueMaximo > 0),
  criadoEm DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (estoqueMinimo <= estoqueMaximo)
);

CREATE TABLE IF NOT EXISTS entradas (
  id TEXT PRIMARY KEY,
  produtoId TEXT NOT NULL,
  quantidade INTEGER NOT NULL CHECK (quantidade > 0),
  valorUnitario REAL NOT NULL CHECK (valorUnitario >= 0),
  data DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (produtoId) REFERENCES produtos(id)
);

CREATE TABLE IF NOT EXISTS saidas (
  id TEXT PRIMARY KEY,
  produtoId TEXT NOT NULL,
  quantidade INTEGER NOT NULL CHECK (quantidade > 0),
  valorUnitario REAL NOT NULL CHECK (valorUnitario >= 0),
  data DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (produtoId) REFERENCES produtos(id)
);

CREATE INDEX IF NOT EXISTS idx_entradas_produto_data ON entradas(produtoId, data);
CREATE INDEX IF NOT EXISTS idx_saidas_produto_data ON saidas(produtoId, data);

DROP VIEW IF EXISTS vw_estoque;
CREATE VIEW vw_estoque AS
SELECT p.id AS produto_id, p.codigo, p.nome AS produto,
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

-- Para inserir dados de teste, execute npm run prisma:seed após as migrations.
