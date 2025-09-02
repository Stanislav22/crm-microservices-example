import { Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { Command } from 'nestjs-command';
import { DataSource, Repository } from 'typeorm';

import { EntityAttributeEntity } from '../modules/entity-attributes/entity/entity-attribute.entity';
import { EntityAttributeTypes } from '../modules/entity-attributes/enums/types';
import { UserEntity } from '../modules/users/entities/user.entity';

@Injectable()
export class FormatUserDateAttributesCommand {
  constructor(private readonly dataSource: DataSource) {}

  // NOTE: FOR LOCAL
  // NOTE: npx nestjs-command users:format-date-attributes

  // NOTE: FOR TEST/PROD
  // NOTE: node dist/cli.js users:format-date-attributes
  @Command({
    command: 'users:format-date-attributes',
    describe: 'Process users with attributes of type "date"',
  })
  async processDateAttributes() {
    console.log('Processing date attributes...');

    await this.dataSource.transaction(async manager => {
      const userRepository: Repository<UserEntity> = manager.getRepository('UserEntity');
      const entityAttributeRepository: Repository<EntityAttributeEntity> =
        manager.getRepository('EntityAttributeEntity');

      const dateAttributes = await entityAttributeRepository
        .createQueryBuilder('entity_attribute')
        .withDeleted()
        .where('entity_attribute.type = :type', { type: EntityAttributeTypes.DATE })
        .getMany();

      if (!dateAttributes.length) {
        console.log('No date attributes found.');

        return;
      }

      const dateAttributeIds = dateAttributes.map(attr => attr.id);

      const usersWithDateAttributes = await userRepository
        .createQueryBuilder('user')
        .where(
          `EXISTS (
            SELECT 1
            FROM jsonb_array_elements(user.attributes) attr
            WHERE (attr->>'entity_attribute_id')::int IN (:...dateAttributeIds)
          )`,
        )
        .setParameter('dateAttributeIds', dateAttributeIds)
        .getMany();

      for (const user of usersWithDateAttributes) {
        let attributesUpdated = false;

        user.attributes = user.attributes.filter(attr => {
          if (!dateAttributeIds.includes(attr.entity_attribute_id)) {
            return true;
          }

          const value = attr.value;

          if (typeof value === 'string') {
            if (this.isIsoDate(value)) {
              return attr;
            }

            const parsedDate = this.parseDate(value);

            if (parsedDate) {
              attr.value = parsedDate.toUTC().toISO();
              attributesUpdated = true;

              return true;
            } else {
              attributesUpdated = true;

              return false;
            }
          }

          return false;
        });

        if (attributesUpdated) {
          await userRepository.save(user);
        }
      }
    });

    console.log('Processing of date attributes completed.');
  }

  /**
   * Check if a string is an ISO date.
   * @param value String to check.
   * @returns true if the string is in ISO format.
   */
  private isIsoDate(value: string): boolean {
    return DateTime.fromISO(value).isValid;
  }

  /**
   * Parsing string format "DD.MM.YYYY" in Luxon DateTime.
   * @param value Attribute string.
   * @returns DateTime object or null if the date is invalid.
   */
  private parseDate(value: string): DateTime | null {
    const date = DateTime.fromFormat(value, 'dd.MM.yyyy', { zone: 'Europe/Kiev' });

    return date.isValid ? date : null;
  }
}
