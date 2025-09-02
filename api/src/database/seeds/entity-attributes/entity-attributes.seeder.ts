import { NestFactory } from '@nestjs/core';

import { AppModule } from '../../../app.module';
import { EntityAttributeOptionEntity } from '../../../modules/entity-attributes/entity/entity-attribute-option.entity';
import { EntityAttributeEntity } from '../../../modules/entity-attributes/entity/entity-attribute.entity';
import { EntityAttributeAccess } from '../../../modules/entity-attributes/enums/access';
import { EntityAttributeKinds } from '../../../modules/entity-attributes/enums/kinds';
import { EntityAttributeTypes } from '../../../modules/entity-attributes/enums/types';
import { PostgresDataSource } from '../../data-source';

export default class EntityAttributesSeeder {
  async seed(): Promise<any> {
    const app = await NestFactory.create(AppModule, { logger: false });

    const repository = PostgresDataSource.getRepository(EntityAttributeEntity);
    const optionRepository = PostgresDataSource.getRepository(EntityAttributeOptionEntity);

    await optionRepository.delete({});
    await repository.delete({});

    // Main block
    const lastNameAttribute = repository.create({
      name: 'Прізвище',
      key: 'last_name',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.TEXT,
      access: EntityAttributeAccess.PUBLIC,
      translations: {
        ua: 'Прізвище',
      },
      base_language: 'ua',
      is_immutable: true,
      is_filter: true,
      required: true,
      is_computed: false,
      handbook_key: null,
      entity_attribute_group_id: 1,
      table_list_width: 160,
      creator_id: 1,
    });

    await repository.save(lastNameAttribute);

    const firstNameAttribute = repository.create({
      name: 'Імʼя',
      key: 'first_name',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.TEXT,
      access: EntityAttributeAccess.PUBLIC,
      translations: {
        ua: 'Імʼя',
      },
      base_language: 'ua',
      is_immutable: true,
      is_filter: true,
      required: true,
      is_computed: false,
      handbook_key: null,
      entity_attribute_group_id: 1,
      table_list_width: 160,
      creator_id: 1,
    });

    await repository.save(firstNameAttribute);

    const middleNameAttribute = repository.create({
      name: 'По-батькові',
      key: 'middle_name',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.TEXT,
      access: EntityAttributeAccess.PUBLIC,
      translations: {
        ua: 'По-батькові',
      },
      base_language: 'ua',
      is_immutable: true,
      is_filter: true,
      required: false,
      is_computed: false,
      handbook_key: null,
      entity_attribute_group_id: 1,
      table_list_width: 160,
      creator_id: 1,
    });

    await repository.save(middleNameAttribute);

    const countryAttribute = repository.create({
      name: 'Країна',
      key: 'country',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.SELECT,
      access: EntityAttributeAccess.PUBLIC,
      translations: {
        ua: 'Країна',
      },
      base_language: 'ua',
      is_immutable: false,
      is_filter: true,
      required: false,
      is_computed: false,
      handbook_key: 'country',
      table_list_width: 120,
      entity_attribute_group_id: 1,
      creator_id: 1,
    });

    await repository.save(countryAttribute);

    const countryOptions = [
      optionRepository.create({
        key: 'country',
        name: 'Україна',
        translations: {
          ua: 'Україна',
        },
        entity_attribute_id: countryAttribute.id,
      }),
      optionRepository.create({
        key: 'country',
        name: 'Польща',
        translations: {
          ua: 'Польща',
        },
        entity_attribute_id: countryAttribute.id,
      }),
      optionRepository.create({
        key: 'country',
        name: 'Словаччина',
        translations: {
          ua: 'Словаччина',
        },
        entity_attribute_id: countryAttribute.id,
      }),
    ];

    await optionRepository.save(countryOptions);

    const cityAttribute = repository.create({
      name: 'Місто',
      key: 'city',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.SELECT,
      access: EntityAttributeAccess.PUBLIC,
      translations: {
        ua: 'Місто',
      },
      base_language: 'ua',
      is_immutable: false,
      is_filter: true,
      required: false,
      is_computed: false,
      handbook_key: 'city',
      entity_attribute_group_id: 1,
      table_list_width: 120,
      creator_id: 1,
    });

    await repository.save(cityAttribute);

    const cityOptions = [
      optionRepository.create({
        key: 'city',
        name: 'Біла Церква',
        translations: { ua: 'Біла Церква' },
        entity_attribute_id: cityAttribute.id,
      }),
      optionRepository.create({
        key: 'city',
        name: 'Дніпро',
        translations: { ua: 'Дніпро' },
        entity_attribute_id: cityAttribute.id,
      }),
      optionRepository.create({
        key: 'city',
        name: 'Київ',
        translations: { ua: 'Київ' },
        entity_attribute_id: cityAttribute.id,
      }),
      optionRepository.create({
        key: 'city',
        name: 'Кропивницький',
        translations: { ua: 'Кропивницький' },
        entity_attribute_id: cityAttribute.id,
      }),
      optionRepository.create({
        key: 'city',
        name: 'Миколаїв',
        translations: { ua: 'Миколаїв' },
        entity_attribute_id: cityAttribute.id,
      }),
      optionRepository.create({
        key: 'city',
        name: 'Одеса',
        translations: { ua: 'Одеса' },
        entity_attribute_id: cityAttribute.id,
      }),
      optionRepository.create({
        key: 'city',
        name: 'Полтава',
        translations: { ua: 'Полтава' },
        entity_attribute_id: cityAttribute.id,
      }),
      optionRepository.create({
        key: 'city',
        name: 'Суми',
        translations: { ua: 'Суми' },
        entity_attribute_id: cityAttribute.id,
      }),
      optionRepository.create({
        key: 'city',
        name: 'Харків',
        translations: { ua: 'Харків' },
        entity_attribute_id: cityAttribute.id,
      }),
      optionRepository.create({
        key: 'city',
        name: 'Черкаси',
        translations: { ua: 'Черкаси' },
        entity_attribute_id: cityAttribute.id,
      }),
      optionRepository.create({
        key: 'city',
        name: 'Чернігів',
        translations: { ua: 'Чернігів' },
        entity_attribute_id: cityAttribute.id,
      }),
      optionRepository.create({
        key: 'city',
        name: 'Ужгород',
        translations: { ua: 'Ужгород' },
        entity_attribute_id: cityAttribute.id,
      }),
      optionRepository.create({
        key: 'city',
        name: 'Вроцлав',
        translations: { ua: 'Вроцлав' },
        entity_attribute_id: cityAttribute.id,
      }),
      optionRepository.create({
        key: 'city',
        name: 'Лодзь',
        translations: { ua: 'Лодзь' },
        entity_attribute_id: cityAttribute.id,
      }),
      optionRepository.create({
        key: 'city',
        name: 'Братислава',
        translations: { ua: 'Братислава' },
        entity_attribute_id: cityAttribute.id,
      }),
    ];

    await optionRepository.save(cityOptions);

    const sexAttribute = repository.create({
      name: 'Стать',
      key: 'sex',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.SELECT,
      access: EntityAttributeAccess.PUBLIC,
      translations: {
        ua: 'Стать',
      },
      base_language: 'ua',
      is_immutable: false,
      is_filter: true,
      required: false,
      is_computed: false,
      handbook_key: 'sex',
      entity_attribute_group_id: 1,
      table_list_width: 100,
      creator_id: 1,
    });

    await repository.save(sexAttribute);

    const sexOptions = [
      optionRepository.create({
        key: 'sex',
        name: 'Чоловіча',
        translations: { ua: 'Чоловіча' },
        entity_attribute_id: sexAttribute.id,
      }),
      optionRepository.create({
        key: 'sex',
        name: 'Жіноча',
        translations: { ua: 'Жіноча' },
        entity_attribute_id: sexAttribute.id,
      }),
    ];

    await optionRepository.save(sexOptions);

    const emailAttribute = repository.create({
      name: 'E-mail',
      key: 'email',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.MAIL,
      access: EntityAttributeAccess.PUBLIC,
      translations: {
        ua: 'E-mail',
      },
      base_language: 'ua',
      is_immutable: false,
      is_filter: true,
      required: false,
      is_computed: false,
      handbook_key: null,
      entity_attribute_group_id: 1,
      table_list_width: 210,
      creator_id: 1,
    });

    await repository.save(emailAttribute);

    const phoneAttribute = repository.create({
      name: 'Контактний телефон',
      key: 'phone',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.PHONE,
      access: EntityAttributeAccess.PUBLIC,
      translations: {
        ua: 'Контактний телефон',
      },
      base_language: 'ua',
      is_immutable: true,
      is_filter: true,
      required: false,
      is_computed: false,
      handbook_key: null,
      entity_attribute_group_id: 1,
      table_list_width: 210,
      creator_id: 1,
    });

    await repository.save(phoneAttribute);

    const positionAttribute = repository.create({
      name: 'Посада',
      key: 'position',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.TEXT,
      access: EntityAttributeAccess.PUBLIC,
      translations: {
        ua: 'Посада',
      },
      base_language: 'ua',
      is_immutable: false,
      is_filter: true,
      required: false,
      is_computed: false,
      handbook_key: null,
      entity_attribute_group_id: 1,
      table_list_width: 210,
      creator_id: 1,
    });

    await repository.save(positionAttribute);

    const departmentAttribute = repository.create({
      name: 'Підрозділ',
      key: 'department',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.DEPARTMENT_RELATION,
      access: EntityAttributeAccess.PUBLIC,
      translations: {
        ua: 'Підрозділ',
      },
      base_language: 'ua',
      is_immutable: true,
      is_filter: true,
      required: false,
      is_computed: false,
      handbook_key: null,
      entity_attribute_group_id: 1,
      table_list_width: 260,
      creator_id: 1,
    });

    await repository.save(departmentAttribute);

    const managerAttribute = repository.create({
      name: 'Керівник',
      key: 'manager',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.USER_RELATION,
      access: EntityAttributeAccess.PUBLIC,
      translations: {
        ua: 'Керівник',
      },
      base_language: 'ua',
      is_immutable: true,
      is_filter: true,
      required: false,
      is_computed: false,
      handbook_key: null,
      entity_attribute_group_id: 1,
      table_list_width: 260,
      creator_id: 1,
    });

    await repository.save(managerAttribute);

    // Position details block
    const positionDetailsAttribute = repository.create({
      name: 'Деталі посади',
      key: 'position_details',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.BIG_TEXT,
      access: EntityAttributeAccess.PUBLIC,
      translations: {
        ua: 'Деталі посади',
      },
      base_language: 'ua',
      is_immutable: true,
      is_filter: false,
      required: false,
      is_computed: false,
      handbook_key: null,
      entity_attribute_group_id: 2,
      table_list_width: 260,
      creator_id: 1,
    });

    await repository.save(positionDetailsAttribute);

    // Employment block
    const employmentFormatAttribute = repository.create({
      name: 'Формат',
      key: 'employment_format',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.SELECT,
      access: EntityAttributeAccess.LIMITED,
      translations: {
        ua: 'Формат',
      },
      base_language: 'ua',
      is_immutable: false,
      is_filter: true,
      required: false,
      is_computed: false,
      handbook_key: 'employment_format',
      entity_attribute_group_id: 3,
      table_list_width: 160,
      creator_id: 1,
    });

    await repository.save(employmentFormatAttribute);

    const employmentFormatOptions = [
      optionRepository.create({
        key: 'employment_format',
        name: 'Офіс/Клініка',
        translations: { ua: 'Офіс/Клініка' },
        entity_attribute_id: employmentFormatAttribute.id,
      }),
      optionRepository.create({
        key: 'employment_format',
        name: 'Віддаленно',
        translations: { ua: 'Віддаленно' },
        entity_attribute_id: employmentFormatAttribute.id,
      }),
    ];

    await optionRepository.save(employmentFormatOptions);

    const officialRegistrationAttribute = repository.create({
      name: 'Офіційне оформлення',
      key: 'official_registration',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.SELECT,
      access: EntityAttributeAccess.LIMITED,
      translations: {
        ua: 'Офіційне оформлення',
      },
      base_language: 'ua',
      is_immutable: false,
      is_filter: true,
      required: false,
      is_computed: false,
      handbook_key: 'official_registration',
      entity_attribute_group_id: 3,
      table_list_width: 160,
      creator_id: 1,
    });

    await repository.save(officialRegistrationAttribute);

    const officialRegistrationOptions = [
      optionRepository.create({
        key: 'official_registration',
        name: 'Юридична особа',
        translations: { ua: 'Юридична особа' },
        entity_attribute_id: officialRegistrationAttribute.id,
      }),
      optionRepository.create({
        key: 'official_registration',
        name: 'Фізична Особа',
        translations: { ua: 'Фізична Особа' },
        entity_attribute_id: officialRegistrationAttribute.id,
      }),
      optionRepository.create({
        key: 'official_registration',
        name: 'ФОП',
        translations: { ua: 'ФОП' },
        entity_attribute_id: officialRegistrationAttribute.id,
      }),
    ];

    await optionRepository.save(officialRegistrationOptions);

    const employmentAttribute = repository.create({
      name: 'Зайнятість',
      key: 'employment',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.SELECT,
      access: EntityAttributeAccess.LIMITED,
      translations: {
        ua: 'Зайнятість',
      },
      base_language: 'ua',
      is_immutable: false,
      is_filter: true,
      required: false,
      is_computed: false,
      handbook_key: 'employment',
      entity_attribute_group_id: 3,
      table_list_width: 120,
      creator_id: 1,
    });

    await repository.save(employmentAttribute);

    const employmentOptions = [
      optionRepository.create({
        key: 'employment',
        name: 'Повна',
        translations: { ua: 'Повна' },
        entity_attribute_id: employmentAttribute.id,
      }),
      optionRepository.create({
        key: 'employment',
        name: 'Часткова',
        translations: { ua: 'Часткова' },
        entity_attribute_id: employmentAttribute.id,
      }),
    ];

    await optionRepository.save(employmentOptions);

    const partTimeWorkAttribute = repository.create({
      name: 'Сумісництво',
      key: 'part_time_work',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.SELECT,
      access: EntityAttributeAccess.LIMITED,
      translations: {
        ua: 'Сумісництво',
      },
      base_language: 'ua',
      is_immutable: false,
      is_filter: true,
      required: false,
      is_computed: false,
      handbook_key: 'part_time_work',
      entity_attribute_group_id: 3,
      table_list_width: 120,
      creator_id: 1,
    });

    await repository.save(partTimeWorkAttribute);

    const partTimeWorkOptions = [
      optionRepository.create({
        key: 'part_time_work',
        name: 'Ні',
        translations: { ua: 'Ні' },
        entity_attribute_id: partTimeWorkAttribute.id,
      }),
      optionRepository.create({
        key: 'part_time_work',
        name: 'Так',
        translations: { ua: 'Так' },
        entity_attribute_id: partTimeWorkAttribute.id,
      }),
      optionRepository.create({
        key: 'part_time_work',
        name: 'Внутрішнє',
        translations: { ua: 'Внутрішнє' },
        entity_attribute_id: partTimeWorkAttribute.id,
      }),
    ];

    await optionRepository.save(partTimeWorkOptions);

    const ageAttribute = repository.create({
      name: 'Вік',
      key: 'age',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.AGE,
      access: EntityAttributeAccess.LIMITED,
      translations: {
        ua: 'Вік',
      },
      base_language: 'ua',
      is_immutable: true,
      is_filter: true,
      required: false,
      is_computed: true,
      handbook_key: null,
      entity_attribute_group_id: 3,
      table_list_width: 88,
      creator_id: 1,
    });

    await repository.save(ageAttribute);

    const birthdayAttribute = repository.create({
      name: 'Дата народження',
      key: 'birthday',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.DATE,
      access: EntityAttributeAccess.LIMITED,
      translations: {
        ua: 'Дата народження',
      },
      base_language: 'ua',
      is_immutable: true,
      is_filter: true,
      required: false,
      is_computed: false,
      handbook_key: null,
      entity_attribute_group_id: 3,
      table_list_width: 160,
      creator_id: 1,
    });

    await repository.save(birthdayAttribute);

    // Notes block
    const notesAttribute = repository.create({
      name: 'Примітки',
      key: 'notes',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.BIG_TEXT,
      access: EntityAttributeAccess.LIMITED,
      translations: {
        ua: 'Примітки',
      },
      base_language: 'ua',
      is_immutable: true,
      is_filter: false,
      required: false,
      is_computed: false,
      entity_attribute_group_id: 4,
      creator_id: 1,
    });

    await repository.save(notesAttribute);

    // HR documents block
    const hrDocumentsAttribute = repository.create({
      name: 'HR документи',
      key: 'hr_documents',
      kind: EntityAttributeKinds.DEFAULT,
      type: EntityAttributeTypes.FILE,
      access: EntityAttributeAccess.LIMITED,
      translations: {
        ua: 'HR документи',
      },
      base_language: 'ua',
      is_immutable: true,
      is_filter: false,
      required: false,
      is_computed: false,
      entity_attribute_group_id: 5,
      creator_id: 1,
    });

    await repository.save(hrDocumentsAttribute);

    await app.close();
    console.log('Entity attributes and options seeded.');
  }
}
