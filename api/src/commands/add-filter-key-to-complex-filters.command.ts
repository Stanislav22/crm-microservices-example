import { Injectable } from '@nestjs/common';
import { Command } from 'nestjs-command';
import { DataSource } from 'typeorm';

@Injectable()
export class AddFilterKeyToComplexFiltersCommand {
  constructor(private dataSource: DataSource) {
  }

  // NOTE: FOR LOCAL
  // NOTE: npx nestjs-command complex-filters:add-filter-key

  // NOTE: FOR TEST/PROD
  // NOTE: node dist/cli.js complex-filters:add-filter-key
  @Command({
    command: 'complex-filters:add-filter-key',
    describe: 'Adding the \'filter_key\' property if it is missing in the filters',
  })
  async updateComplexFilters() {
    console.log('Updating complex filters...');

    await this.dataSource.transaction(async (manager) => {
      const complexFilterRepository = manager.getRepository('ComplexFilterEntity');
      const complexFilters = await complexFilterRepository.find();

      for (const filter of complexFilters) {
        let updated = false;


        filter.filters = filter.filters.map((field) => {
          if (!field.filter_key) {
            updated = true;

            if (filter.entity_type === 'UserEntity') {
              return { ...field, filter_key: 'entity_attribute_id' };
            } else if (['TaskEntity', 'GroupEntity', 'GroupTaskEntity', 'GroupInvitationEntity'].includes(filter.entity_type)) {
              return { ...field, filter_key: 'name' };
            }
          }

          return field;
        });

        if (updated) {
          await complexFilterRepository.save(filter);
        }
      }
    });

    console.log('Complex filters updated!');
  }
}