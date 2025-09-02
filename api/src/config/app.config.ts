import {registerAs} from "@nestjs/config";
import * as process from "process";

export default registerAs('app', () => ({
    app_name: process.env.APP_NAME,
    postgres_type: process.env.POSTGRES_TYPE,
    postgres_host: process.env.POSTGRES_HOST,
    postgres_port: process.env.POSTGRES_PORT,
    postgres_username: process.env.POSTGRES_USERNAME,
    postgres_password: process.env.POSTGRES_PASSWORD,
    postgres_db: process.env.POSTGRES_DATABASE,
}))
