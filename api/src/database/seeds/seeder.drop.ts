import { seeder } from "nestjs-seeder";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PostgresDataSource } from "../data-source";
import DropTablesSeed from "./drop.tables.seed";

seeder(TypeOrmModule.forRoot(PostgresDataSource.options)).run([DropTablesSeed])