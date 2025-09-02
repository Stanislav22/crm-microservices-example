import { SetMetadata } from '@nestjs/common';

export const PermissionsIn = (...permissionsIn: string[]) => SetMetadata('permissionsIn', permissionsIn);