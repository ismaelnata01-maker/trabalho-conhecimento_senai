import express from "express";
import cors from "cors";
import produtosRoutes from "./routes/produtos.routes";
import entradasRoutes from "./routes/entradas.routes";
import saidasRoutes from "./routes/saidas.routes";
import relatoriosRoutes from "./routes/relatorios.routes";
import { errorHandler } from "./middlewares/errorHandler";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", sistema: "Controle de Almoxarifado" });
});

app.use("/api/produtos", produtosRoutes);
app.use("/api/entradas", entradasRoutes);
app.use("/api/saidas", saidasRoutes);
app.use("/api/relatorios", relatoriosRoutes);

app.use((_req, res) => {
  res.status(404).json({ erro: "Rota não encontrada." });
});

app.use(errorHandler);
