import { BaseEvent } from 'src/common/events/base.event';

import { FileEntity } from '../../files/entities/file.entity';
import { FileEventType } from '../enums/file-events.enum';

export class FileDeletedEvent extends BaseEvent {
  constructor(entityId: string | number, file: FileEntity, triggeredBy: number) {
    super(FileEventType.DELETED, entityId, file, { triggeredBy });
  }
}
