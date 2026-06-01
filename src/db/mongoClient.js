import dns from "dns";
import { MongoClient } from "mongodb";

if (process.env.MONGODB_DNS_SERVERS) {
    dns.setServers(
        process.env.MONGODB_DNS_SERVERS.split(",")
            .map((s) => s.trim())
            .filter(Boolean)
    );
} else {
    dns.setServers(["1.1.1.1", "8.8.8.8"]);
}

export const mongoUri =
    process.env.MONGODB_URI ||
    "mongodb://localhost:27017,localhost:27018,localhost:27019/?replicaSet=RP";

export const dbName = process.env.MONGODB_DB || "prueba";

export const client = new MongoClient(mongoUri, {
    retryWrites: true,
    w: "majority",
    readPreference: "primary",
    serverSelectionTimeoutMS: 30000,
});

export async function connectMongo() {
    try {
        await client.connect();
        await client.db("admin").command({ ping: 1 });
        console.log("Conectado a MongoDB:", mongoUri.replace(/:[^:@/]+@/, ":****@"));
        return true;
    } catch (err) {
        console.error("Error conectando a MongoDB:", err.message);
        return false;
    }
}

export async function ensureUsuariosCollection() {
    const db = client.db(dbName);
    const collectionName = "usuarios";
    const existing = await db.listCollections({ name: collectionName }).toArray();

    if (existing.length) {
        return;
    }

    await db.createCollection(collectionName, {
        validator: {
            $jsonSchema: {
                bsonType: "object",
                required: ["nombre", "email", "edad"],
                properties: {
                    nombre: {
                        bsonType: "string",
                        description: "Debe ser el nombre del usuario",
                    },
                    email: {
                        bsonType: "string",
                        pattern: "^.+@.+$",
                        description: "Debe ser un email válido",
                    },
                    edad: {
                        bsonType: "int",
                        minimum: 0,
                        description: "Debe ser la edad del usuario",
                    },
                },
            },
        },
    });
    console.log('Colección "usuarios" creada en la base de datos', dbName);
}
