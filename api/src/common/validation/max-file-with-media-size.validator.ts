import { FileValidator } from '@nestjs/common';
// import { FileValidator, FileValidatorError } from '@nestjs/common/pipes/file/file-validator.interface';

export class MaxFileWithMediaSizeValidator extends FileValidator<{ maxSize: number }> {
  constructor(private readonly maxSizeMap: { [key: string]: number }) {
    super({ maxSize: 0 });
  }

  isValid(file?: Express.Multer.File): boolean {
    if (!file) return false;

    const fileType = file.mimetype;
    const maxSize = /^(audio|video)\//.test(fileType)
      ? this.maxSizeMap['audio_video']
      : this.maxSizeMap['default'];

    return file.size <= maxSize;
  }

  buildErrorMessage(): string {
    return `File exceeds the allowed size limit.`;
  }
}