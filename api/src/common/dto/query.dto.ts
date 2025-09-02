import { Transform } from 'class-transformer';
import { IsOptional } from 'class-validator';

import { AttributeSort, Filter, Select, Sort } from '../types/BaseTypes';

export default class QueryDto<Entity> {
  @IsOptional()
  filters?: Filter;

  @IsOptional()
  sort?: Sort<Entity>;

  @IsOptional()
  attributeSort?: AttributeSort;

  @IsOptional()
  take?: number;

  @IsOptional()
  skip?: number;

  @IsOptional()
  relations?: string[] | null;

  @IsOptional()
  morphRelations?: string[];

  @IsOptional()
  select?: Select<Entity>;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  skipPagination?: boolean;
}
