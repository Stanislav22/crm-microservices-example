import {registerAs} from "@nestjs/config";
import * as process from "process";

export default registerAs('db', () => ({
    connection: process.env.DB_CONNECTION ?? 'postgres',
    postgres: {
        type: 'postgres',
        replication: {
            master: {
                type: 'postgres',
                host: process.env.POSTGRES_HOST,
                port: parseInt(process.env.POSTGRES_PORT),
                username: process.env.POSTGRES_USERNAME,
                password: process.env.POSTGRES_PASSWORD,
                database: process.env.POSTGRES_DATABASE,
                synchronize: false,
                logging: true,
            },
            slaves: [
                {
                    host: process.env.POSTGRES_REPLICA_HOST ?? process.env.POSTGRES_HOST,
                    port: parseInt(process.env.POSTGRES_PORT),
                    username: process.env.POSTGRES_USERNAME,
                    password: process.env.POSTGRES_PASSWORD,
                    database: process.env.POSTGRES_DATABASE,
                    synchronize: false,
                    logging: true,
                    readOnly: true,
                },
                {
                    host: process.env.POSTGRES_REPLICA_HOST_SECOOND ?? process.env.POSTGRES_HOST,
                    port: parseInt(process.env.POSTGRES_PORT),
                    username: process.env.POSTGRES_USERNAME,
                    password: process.env.POSTGRES_PASSWORD,
                    database: process.env.POSTGRES_DATABASE,
                    synchronize: false,
                    logging: true,
                    readOnly: true,
                },
            ],
        }
    },
    mongo: {
        type: "mongodb",
        host: process.env.MONGO_HOST,
        port: parseInt(process.env.MONGO_PORT),
        username: process.env.MONGO_USER,
        password: process.env.MONGO_PASSWORD,
        database: process.env.MONGO_DB,
    },
}))