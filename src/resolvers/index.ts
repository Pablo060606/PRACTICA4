import {getAlumnosCollection,getAsignaturasCollection} from "../config/database";
import {ObjectId} from "mongodb";
import type {AlumnoT, AlumnoPatchT, AsignaturaT, AsignaturaPatchT} from "../models/types";

const checkAsignaturasExisten = async (asignaturas: ObjectId[]) => {
    const collection = getAsignaturasCollection();

    const asignaturasQueExisten = await collection.find({
        _id: {$in: asignaturas}
    }).toArray();

    if(asignaturasQueExisten.length !== asignaturas.length){
        throw new Error("Algunas asignaturas no existen")
    }
}

const checkAlumnosExisten = async (alumnos: ObjectId[]) => {
    const collection = getAlumnosCollection();

    const alumnosQueExisten = await collection.find({
        _id: {$in: alumnos}
    }).toArray();

    if(alumnosQueExisten.length !== alumnos.length){
        throw new Error("Algunos alumnos no existen")
    }
}

export const resolvers = {
    Query: {
        alumnos: async () => {
            const collection = getAlumnosCollection();

            return await collection.find().toArray();
        },

        alumno: (_:unknown, args: {id: string}) => {
            const id = new ObjectId(args.id);
            const collection = getAlumnosCollection();

            return collection.findOne({_id: id});
        },

        alumnosPorEdad: (_:unknown, args: {edad: number}) => {
            const {edad} = args;
            const collection = getAlumnosCollection();

            return collection.find({edad}).toArray();
        },

        asignaturas: async () => {
            const collection = getAsignaturasCollection();

            return await collection.find().toArray();
        },

        asignatura: async (_:unknown, args: {id: string}) => {
            const collection = getAsignaturasCollection();

            return await collection.findOne({_id: new ObjectId(args.id)});
        },

        asignaturasPorCurso: (_:unknown, args: {curso: number}) => {
            const {curso} = args;
            const collection = getAsignaturasCollection();

            return collection.find({curso}).toArray();
        },

        alumnosPorAsignatura: async (_:unknown, args: {asignaturaId: string}) => {
            const {asignaturaId} = args;
            const collection = getAlumnosCollection();

            return await collection.find({
                asignaturas: new ObjectId(asignaturaId)
            }).toArray();
        },

        asignaturasPorAlumno: async (_:unknown, args: {alumnoId: string}) => {
            const {alumnoId} = args;
            const collection = getAsignaturasCollection();

            return await collection.find({
                alumnos: new ObjectId(alumnoId)
            }).toArray();
        }
    },

    Mutation: {
        crearAlumno: async (_:unknown, args: {input: AlumnoT}) => {
    const collection = getAlumnosCollection();

    const nuevoAlumno: AlumnoT = {
        ...args.input,
        asignaturas: args.input.asignaturas
            ? args.input.asignaturas.map(idAsignatura => new ObjectId(idAsignatura))
            : []
    }

    await checkAsignaturasExisten(nuevoAlumno.asignaturas);

    const insertada = await collection.insertOne(nuevoAlumno);

    const nuevoAlumnoConId = await collection.findOne({
        _id: insertada.insertedId
    });

    return nuevoAlumnoConId;
},

        actualizarAlumno: async (_:unknown, args: {id: string, input: AlumnoPatchT}) => {
            const collection = getAlumnosCollection();
            const id = new ObjectId(args.id);

            if(args.input.asignaturas){
                await checkAsignaturasExisten(
                    args.input.asignaturas.map(idAsignatura => new ObjectId(idAsignatura))
                )
            }

            return await collection.findOneAndUpdate(
                {_id: id},
                {$set: args.input.asignaturas ? {
                    ...args.input,
                    asignaturas: args.input.asignaturas.map(
                        idAsignatura => new ObjectId(idAsignatura)
                    )
                } : args.input},
                {returnDocument: "after"}
            );
        },

eliminarAlumno: async (_:unknown, args: {id: string}) => {
    const collection = getAlumnosCollection();
    const asignaturasCollection = getAsignaturasCollection();
    const id = new ObjectId(args.id);

    const asignaturas = await asignaturasCollection.find({alumnos: id}).toArray();

    const promesas = [];

    asignaturas.forEach(asignatura => {
        promesas.push(asignaturasCollection.findOneAndUpdate(
            {_id: asignatura._id},
            {$set: {
                alumnos: asignatura.alumnos.filter(
                    idAlumno => idAlumno.toString() !== id.toString()
                )
            }}
        ));
    });

    return await collection.findOneAndDelete({_id: id});
},

        crearAsignatura: async (_:unknown, args: {input: AsignaturaT}) => {
    const collection = getAsignaturasCollection();

    const nuevaAsignatura: AsignaturaT = {
        ...args.input,
        alumnos: args.input.alumnos
            ? args.input.alumnos.map(idAlumno => new ObjectId(idAlumno))
            : []
    }

    await checkAlumnosExisten(nuevaAsignatura.alumnos);

    const insertada = await collection.insertOne(nuevaAsignatura);

    const nuevaAsignaturaConId = await collection.findOne({
        _id: insertada.insertedId
    });

    return nuevaAsignaturaConId;
},

        actualizarAsignatura: async (_:unknown, args: {id: string, input: AsignaturaPatchT}) => {
            const collection = getAsignaturasCollection();
            const id = new ObjectId(args.id);

            if(args.input.alumnos){
                await checkAlumnosExisten(
                    args.input.alumnos.map(idAlumno => new ObjectId(idAlumno))
                )
            }

            return await collection.findOneAndUpdate(
                {_id: id},
                {$set: args.input.alumnos ? {
                    ...args.input,
                    alumnos: args.input.alumnos.map(
                        idAlumno => new ObjectId(idAlumno)
                    )
                } : args.input},
                {returnDocument: "after"}
            );
        },

        eliminarAsignatura: async (_:unknown, args: {id: string}) => {
            const collection = getAsignaturasCollection();
            const alumnosCollection = getAlumnosCollection();
            const id = new ObjectId(args.id);

            const alumnos = await alumnosCollection.find({asignaturas: id}).toArray();

            const promesas= [];

            alumnos.forEach(alumno => {
                promesas.push(alumnosCollection.findOneAndUpdate(
                    {_id: alumno._id},
                    {$set: {
                        asignaturas: alumno.asignaturas.filter(
                            idAsignatura => idAsignatura.toString() !== id.toString()
                        )
                    }}
                ));
            });

            return await collection.findOneAndDelete({_id: id});
        },

        matricularAlumno: async (_:unknown, args: {alumnoId: string, asignaturaId: string}) => {
            const alumnosCollection = getAlumnosCollection();
            const asignaturasCollection = getAsignaturasCollection();

            const alumnoId = new ObjectId(args.alumnoId);
            const asignaturaId = new ObjectId(args.asignaturaId);

            const alumno = await alumnosCollection.findOne({_id: alumnoId});
            const asignatura = await asignaturasCollection.findOne({_id: asignaturaId});

            if(!alumno || !asignatura){
                throw new Error("El alumno o la asignatura no existen")
            }

            const alumnos = asignatura.alumnos.filter(
                id => id.toString() !== alumnoId.toString()
            );

            const asignaturas = alumno.asignaturas.filter(
                id => id.toString() !== asignaturaId.toString()
            );

            await asignaturasCollection.findOneAndUpdate(
                {_id: asignaturaId},
                {$set: {alumnos: [...alumnos, alumnoId]}}
            );

            return await alumnosCollection.findOneAndUpdate(
                {_id: alumnoId},
                {$set: {asignaturas: [...asignaturas, asignaturaId]}},
                {returnDocument: "after"}
            );
        },

        desmatricularAlumno: async (_:unknown, args: {alumnoId: string, asignaturaId: string}) => {
            const alumnosCollection = getAlumnosCollection();
            const asignaturasCollection = getAsignaturasCollection();

            const alumnoId = new ObjectId(args.alumnoId);
            const asignaturaId = new ObjectId(args.asignaturaId);

            const alumno = await alumnosCollection.findOne({_id: alumnoId});
            const asignatura = await asignaturasCollection.findOne({_id: asignaturaId});

            if(!alumno || !asignatura){
                throw new Error("El alumno o la asignatura no existen")
            }

            await asignaturasCollection.findOneAndUpdate(
                {_id: asignaturaId},
                {$set: {
                    alumnos: asignatura.alumnos.filter(
                        id => id.toString() !== alumnoId.toString()
                    )
                }}
            );

            return await alumnosCollection.findOneAndUpdate(
                {_id: alumnoId},
                {$set: {
                    asignaturas: alumno.asignaturas.filter(
                        id => id.toString() !== asignaturaId.toString()
                    )
                }},
                {returnDocument: "after"}
            );
        }
    },

    AlumnoT: {
        asignaturas: async (parent: AlumnoT) => {
            const collection = getAsignaturasCollection();

            const asignaturas = await collection.find({
                _id: {$in: parent.asignaturas}
            }).toArray();

            return asignaturas;
        }
    },

    AsignaturaT: {
        id: (parent: AsignaturaT) => {
            return parent._id?.toString();
        },

        alumnos: async (parent: AsignaturaT) => {
            const collection = getAlumnosCollection();

            const alumnos = await collection.find({
                _id: {$in: parent.alumnos}
            }).toArray();

            return alumnos;
        }
    }
};