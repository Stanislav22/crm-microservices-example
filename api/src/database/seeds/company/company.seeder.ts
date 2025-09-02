import { Seeder } from 'nestjs-seeder';
import { PostgresDataSource } from '../../data-source';
import { CompanyEntity } from '../../../modules/company/entity/company.entity';
import { ConfigService } from '@nestjs/config';
import { AppModule } from '../../../app.module';
import { NestFactory } from '@nestjs/core';

export default class CompanySeeder {

  async seed() {
    const app = await NestFactory.create(AppModule, { logger: false });
    const configService = app.get(ConfigService);
    const typeList = await PostgresDataSource.createQueryBuilder()
      .insert()
      .into(CompanyEntity)
      .values({
        name: configService.get('app.app_name'),
      })
      .orUpdate(['name'], ['name'], { skipUpdateIfNoValuesChanged: true })
      .returning(['id', 'name'])
      .execute();

    await app.close();

    console.log('Company(s) successfully seeded .');
  }

}