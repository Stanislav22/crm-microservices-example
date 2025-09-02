import { NestFactory } from '@nestjs/core';

import { AppModule } from '../../../app.module';
import { EntityAttributeGroupEntity } from '../../../modules/entity-attributes/entity/entity-attribute-group.entity';
import { EntityAttributeEntity } from '../../../modules/entity-attributes/entity/entity-attribute.entity';
import { EntityAttributeGroupKinds } from '../../../modules/entity-attributes/entity/kinds';
import { PostgresDataSource } from '../../data-source';

export default class EntityAttributeGroupsSeeder {
  async seed(): Promise<any> {
    const app = await NestFactory.create(AppModule, { logger: false });

    const attributeRepository = PostgresDataSource.getRepository(EntityAttributeEntity);
    const groupRepository = PostgresDataSource.getRepository(EntityAttributeGroupEntity);

    await attributeRepository.delete({});
    await groupRepository.delete({});

    const basicInfoGroup = groupRepository.create({
      entity: 'users',
      name: 'Основна інформація',
      key: 'basic_info',
      description: null,
      kind: EntityAttributeGroupKinds.DEFAULT,
      can_add_field: true,
      translations: {
        ua: 'Основна інформація',
      },
      base_language: 'ua',
      creator_id: 1,
    });

    await groupRepository.save(basicInfoGroup);

    const positionDetailsGroup = groupRepository.create({
      entity: 'users',
      name: 'Деталі посади',
      key: 'position_details',
      description: null,
      kind: EntityAttributeGroupKinds.DEFAULT,
      can_add_field: false,
      translations: {
        ua: 'Деталі посади',
      },
      base_language: 'ua',
      creator_id: 1,
    });

    await groupRepository.save(positionDetailsGroup);

    const employmentGroup = groupRepository.create({
      entity: 'users',
      name: 'Працевлаштування',
      key: 'employment',
      description: null,
      kind: EntityAttributeGroupKinds.DEFAULT,
      can_add_field: true,
      translations: {
        ua: 'Працевлаштування',
      },
      base_language: 'ua',
      creator_id: 1,
    });

    await groupRepository.save(employmentGroup);

    const notesGroup = groupRepository.create({
      entity: 'users',
      name: 'Примітки',
      key: 'notes',
      description: null,
      kind: EntityAttributeGroupKinds.DEFAULT,
      can_add_field: false,
      translations: {
        ua: 'Примітки',
      },
      base_language: 'ua',
      creator_id: 1,
    });

    await groupRepository.save(notesGroup);

    const hrDocumentsGroup = groupRepository.create({
      entity: 'users',
      name: 'HR документи',
      key: 'hr_documents',
      description: null,
      kind: EntityAttributeGroupKinds.DEFAULT,
      can_add_field: false,
      translations: {
        ua: 'HR документи',
      },
      base_language: 'ua',
      creator_id: 1,
    });

    await groupRepository.save(hrDocumentsGroup);

    await app.close();
    console.log('Entity attribute groups seeded.');
  }
}
