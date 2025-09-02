import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions, TypeOrmOptionsFactory } from '@nestjs/typeorm';

@Injectable()
export class TypeOrmConfigService implements TypeOrmOptionsFactory {
  constructor(private readonly configService: ConfigService) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    const connection = this.configService.get<string>('db.connection');
    const options = this.configService.get('db.' + connection);

    return {
      ...options,
      cache: false,
      entities: ['dist/**/*.entity.js'],
      synchronize: false, //Don't set it to true !
      migrations: ['dist/database/migrations/*.{js, ts}'],
      logging: false,
      logger: 'false',
    };
  }
}
