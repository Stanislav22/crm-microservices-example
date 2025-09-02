import {Seeder} from "nestjs-seeder";
import {PostgresDataSource} from "../data-source";

export default class DropTablesSeed implements Seeder {

    async drop(): Promise<any> {
        return Promise.resolve(undefined);
    }

    async seed(): Promise<any> {
        return new Promise(async (resolve, reject) => {
            await PostgresDataSource.dropDatabase().then(() => {
                console.log('Drop database was success');
            }).catch(() => {
                console.log('Something went wrong with dropping DB');
            })

            resolve(1)
        })
    }
}