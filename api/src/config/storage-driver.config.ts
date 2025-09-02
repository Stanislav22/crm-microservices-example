import * as process from 'process';

import { registerAs } from '@nestjs/config';

import { S3Config } from '../common/interfaces/S3Config';

export enum StorageDriverType {
  AWS = 'aws-s3',
  LOCAL = 'local',
}

export default registerAs('storage-driver', () => ({
  driver: process.env.STORAGE_DRIVER ?? StorageDriverType.AWS,
  local: {},
  [StorageDriverType.AWS]: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_S3_REGION,
    bucket: process.env.AWS_S3_BUCKET,
    endpoint: process.env.AWS_ENDPOINT,
    forcePathStyle: process.env.AWS_FORCE_PATH_STYLE || false,
  } as S3Config,
}));
