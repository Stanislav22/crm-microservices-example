import { safeString, safeNumeric, stringularArray } from '../../../helpers/sanitize-arg';

export function Filter(fieldName: string, operator: string = '=') {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
    descriptor.value = function (...args: any[]) {
      const [query, value] = args;
      if (Array.isArray(value)) {
        if (operator === 'exclude') {
          query.andWhere(`${query.alias}.${fieldName} NOT IN (:...${fieldName})`, { [fieldName]: stringularArray(value) });
        } else {
          query.andWhere(`${query.alias}.${fieldName} IN (:...${fieldName})`, { [fieldName]: stringularArray(value) });
        }
      } else if (operator === 'ILIKE') {
        query.andWhere(`${query.alias}.${fieldName} ILIKE :${fieldName}`, { [fieldName]: `%${safeString(value)}%` });
      } else if (typeof value === 'number') {
        query.andWhere(`${query.alias}.${fieldName} ${operator} :${fieldName}`, { [fieldName]: safeNumeric(value) });
      } else {
        query.andWhere(`${query.alias}.${fieldName} ${operator} :${fieldName}`, { [fieldName]: safeString(value) });
      }
      return originalMethod.apply(this, args);
    };
    return descriptor;
  };
}

export function Sort(fieldName: string) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
    descriptor.value = function (...args: any[]) {
      const [query, order] = args;
      query.orderBy(`${query.alias}.${fieldName}`, order);
      return originalMethod.apply(this, ...args);
    };
    return descriptor;
  };
}

export function DateFilter(fieldName: string, operator: 'gte' | 'lte' = 'gte') {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
    descriptor.value = function (...args: any[]) {
      const [query, value] = args;
      const dateOperator = operator === 'gte' ? '>=' : '<=';
      query.andWhere(`DATE(${query.alias}.${fieldName}) ${dateOperator} :${fieldName}`, { [fieldName]: safeString(value) });
      return originalMethod.apply(this, args);
    };
    return descriptor;
  };
}
