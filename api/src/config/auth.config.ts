import {registerAs} from "@nestjs/config";
import * as process from "process";

export default registerAs('auth', () => ({
    jwt:{
        secretJwtToken: process.env.SECRET_JWT_TOKEN,
    }
}))
