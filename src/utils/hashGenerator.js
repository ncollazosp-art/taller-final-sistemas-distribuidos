import crypto from "crypto";

const generate = (word) => {

    const hash = crypto.createHash('sha256');

    // Actualizamos el hash con la palabra
    hash.update(word);

    // Generamos el hash en formato hexadecimal
    const hashHex = hash.digest('hex');

    // Devolvemos el hash generado
    return hashHex;

};

export default generate;