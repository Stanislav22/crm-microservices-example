import { BaseEvent } from 'src/common/events/base.event';

import { FileEntity } from '../../files/entities/file.entity';
import { FileEventType } from '../enums/file-events.enum';

export class FileUploadedEvent extends BaseEvent {
  constructor(entityId: string | number, files: FileEntity[], triggeredBy: number) {
    super(FileEventType.UPLOADED, entityId, files, { triggeredBy });
  }
}
