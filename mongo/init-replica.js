const hosts = ["mongo1:27017", "mongo2:27017", "mongo3:27017", "mongo-arb:27017"];

function waitForHost(host, maxAttempts) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            const conn = new Mongo(host);
            conn.getDB("admin").runCommand({ ping: 1 });
            print("Listo:", host);
            return;
        } catch (e) {
            print("Esperando", host, `(${attempt}/${maxAttempts})`);
            sleep(2000);
        }
    }
    throw new Error(`Timeout esperando ${host}`);
}

function getReplicaPrimary() {
    const hello = db.getSiblingDB("admin").runCommand({ hello: 1 });
    if (hello.isWritablePrimary) {
        return hello.me;
    }
    return hello.primary || null;
}

hosts.forEach((host) => waitForHost(host, 60));

const existingPrimary = getReplicaPrimary();
if (existingPrimary) {
    print("Replica set RP operativo. Primario:", existingPrimary);
    quit(0);
}

try {
    rs.initiate({
        _id: "RP",
        members: [
            { _id: 0, host: "mongo1:27017", priority: 2 },
            { _id: 1, host: "mongo2:27017", priority: 1 },
            { _id: 2, host: "mongo3:27017", priority: 1 },
            { _id: 3, host: "mongo-arb:27017", arbiterOnly: true },
        ],
    });
    print("Replica set RP inicializado.");
} catch (e) {
    print("initiate:", e);
}

for (let attempt = 1; attempt <= 180; attempt++) {
    const primary = getReplicaPrimary();
    if (primary) {
        print("Nodo primario:", primary);
        quit(0);
    }
    sleep(1000);
}

print("Timeout esperando PRIMARY en el replica set.");
quit(1);
