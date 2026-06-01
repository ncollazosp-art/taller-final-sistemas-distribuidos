import { Router } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { Int32 } from "bson";
import { client, dbName, mongoUri } from "../db/mongoClient.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, "../../public");

const router = Router();

router.get("/api/debug", async (req, res) => {
    try {
        const db = client.db(dbName);
        const usuarios = db.collection("usuarios");
        const count = await usuarios.countDocuments();
        res.json({
            ok: true,
            mongoUri: mongoUri.replace(/:[^:@/]+@/, ":****@"),
            dbName,
            usuariosCount: count,
        });
    } catch (err) {
        res.status(503).json({ ok: false, error: err.message });
    }
});

router.get("/", (req, res) => {
    res.sendFile(path.join(publicDir, "index.html"));
});

router.post("/submit", async (req, res) => {
    try {
        const db = client.db(dbName);
        const usuarios = db.collection("usuarios");

        const edadNum = parseInt(req.body.edad, 10);
        if (Number.isNaN(edadNum) || edadNum < 0) {
            return res.status(400).send("Edad inválida");
        }

        const nuevoUsuario = {
            nombre: String(req.body.nombre).trim(),
            email: String(req.body.email).trim(),
            edad: new Int32(edadNum),
        };

        const result = await usuarios.insertOne(nuevoUsuario);
        console.log("Usuario insertado:", result.insertedId);
        res.send("Registro completado.");
    } catch (err) {
        console.error("Error insertando usuario:", err);
        res.status(500).send("Error registrando usuario");
    }
});

router.get("/usuarios", async (req, res) => {
    try {
        const db = client.db(dbName);
        const usuarios = db.collection("usuarios");
        const listaUsuarios = await usuarios.find({}).toArray();
        res.json(listaUsuarios);
    } catch (err) {
        console.error("Error obteniendo usuarios:", err);
        res.status(500).send("Error obteniendo usuarios");
    }
});

export default router;
