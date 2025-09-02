type Filter = { [key: string]: any };
type SortDirection = 'ASC' | 'DESC';
type Sort<Entity> = { [key in keyof Entity]?: SortDirection };
type AttributeSort = {
  attribute_id: number;
  sort_direction: SortDirection;
};
type Select<Entity> = (keyof Entity)[];

export { Filter, Sort, SortDirection, Select, AttributeSort };
