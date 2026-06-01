import express from "express";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import IndexRoutes from "./routes/index.js";
import crudRoutes from "./routes/crud.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, "../public");

const app = express();

app.set("port", process.env.PORT || 3000);
app.use(morgan("dev"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(publicDir));

app.use("/generateHash", IndexRoutes);
app.use(crudRoutes);

export default app;
