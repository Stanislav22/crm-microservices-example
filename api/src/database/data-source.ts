import {DataSource} from "typeorm";
import 'dotenv/config'
import * as process from "process";

export const PostgresDataSource = new DataSource({
    type: "postgres",
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    username: process.env.POSTGRES_USERNAME,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DATABASE,
    entities: ["dist/**/*.entity.js"],
    synchronize: false, //Don't set it to true !
    migrations: ["dist/database/migrations/*.js"],
    logging: ['error'],
    logger: "file",
});
PostgresDataSource.initialize().then(() => {
    console.log("Postgres Data Source has been initialized!");
})
    .catch((err) => {
        console.error("Error during Postgres Data Source initialization", err);
    });