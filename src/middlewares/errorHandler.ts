import { ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({
      erro: "Dados inválidos.",
      detalhes: error.issues.map((issue) => ({
        campo: issue.path.join("."),
        mensagem: issue.message
      }))
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      res.status(409).json({ erro: "Já existe um registro com esse código." });
      return;
    }
    if (error.code === "P2025") {
      res.status(404).json({ erro: "Registro não encontrado." });
      return;
    }
    if (error.code === "P2003") {
      res.status(400).json({ erro: "Relacionamento inválido." });
      return;
    }
  }

  const status = typeof error === "object" && error !== null && "status" in error
    ? Number((error as { status: unknown }).status)
    : 500;

  if (status >= 400 && status < 600) {
    res.status(status).json({
      erro: error instanceof Error ? error.message : "Não foi possível concluir a operação."
    });
    return;
  }

  console.error(error);
  res.status(500).json({ erro: "Erro interno do servidor." });
};
