import type {ObjectId} from "mongodb";

export type AlumnoT = {
    _id?: ObjectId,
    nombre: string,
    edad: number,
    email: string,
    asignaturas: ObjectId[]
}

export type AlumnoPatchT = {
    nombre?: string,
    edad?: number,
    email?: string,
    asignaturas?: ObjectId[]
}

export type AsignaturaT = {
    _id?: ObjectId,
    nombre: string,
    creditos: number,
    curso: number,
    alumnos: ObjectId[]
}

export type AsignaturaPatchT = {
    nombre?: string,
    creditos?: number,
    curso?: number,
    alumnos?: ObjectId[]
}