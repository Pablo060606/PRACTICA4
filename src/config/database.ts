import { MongoClient } from "mongodb";
import type { Collection } from "mongodb";
import { AlumnoT, AsignaturaT } from "../models/types.js";

const client = new MongoClient("mongodb+srv://pablogomezromero06_db_user:IenqOzMiUoBxvv0Q@cluster0.fho5q9n.mongodb.net/");

let alumnosCollection: Collection<AlumnoT>;
let asignaturasCollection: Collection<AsignaturaT>;


export const connectDB = async () => {

    await client.connect();

    const db = client.db("practica4");

    alumnosCollection = db.collection<AlumnoT>("alumnos")
    asignaturasCollection = db.collection<AsignaturaT>("asignatura")

    console.log("Conectado a MongoDB");
}

export const getAlumnosCollection = () => {
    return alumnosCollection;
}

export const getAsignaturasCollection = () => {
    return asignaturasCollection
}