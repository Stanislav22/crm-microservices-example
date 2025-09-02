import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';

import { RequirePermission } from '../../../common/decorators/require-permission.decorator';
import QueryDto from '../../../common/dto/query.dto';
import { Paginated } from '../../../common/interfaces/Paginated';
import { MaxFileWithMediaSizeValidator } from '../../../common/validation/max-file-with-media-size.validator';
import { CompanyId } from '../../../decorators/company_id.decorator';
import { RequestContextService } from '../../als/services/request-context.service';
import { FilesService } from '../../files/services/files.service';
import { PermissionCompanyEnum } from '../../permissions/enums/permission.enum';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserEntity } from '../entities/user.entity';
import { HashPasswordPipe } from '../pipes/hash-password.pipe';
import { UserResponse } from '../responses/user.response';
import { UserService } from '../services/user.service';

@Controller('users')
export class UserController {
  constructor(
    private readonly requestContextService: RequestContextService,
    private readonly service: UserService,
    private readonly fileService: FilesService,
  ) {}

  @Post()
  @RequirePermission(PermissionCompanyEnum.CREATE_EMPLOYEE_ACCOUNT)
  create(@Body(HashPasswordPipe) createUserDto: CreateUserDto): Promise<UserResponse | UserEntity> {
    const user = this.requestContextService.getUser();

    return this.service.create(createUserDto, user);
  }

  @Get('permissions')
  getPermissions() {
    const user = this.requestContextService.getUser();

    return this.service.getPermissions(user.id);
  }

  @Get('count')
  findAllCount(@Query() queryDto: QueryDto<UserEntity>, @CompanyId() companyId: number | null) {
    return this.service.findAllCount(queryDto, companyId);
  }

  @Get('by-param')
  findByParam(
    @Query() queryDto: QueryDto<UserEntity>,
    @CompanyId() companyId: number | null,
  ): Promise<UserResponse | UserEntity | null> {
    return this.service.findByParam(queryDto, companyId);
  }

  @Get('export-xls')
  @RequirePermission(PermissionCompanyEnum.EXPORT_EMPLOYEE_LIST)
  exportXls(
    @Query() queryDto: QueryDto<UserEntity>,
    @CompanyId() companyId: number | null,
    @Res() res: Response,
  ) {
    return this.service.exportXls(queryDto, companyId, res);
  }

  @Get()
  @RequirePermission(PermissionCompanyEnum.VIEW_ALL_EMPLOYEES)
  findAll(
    @Query() queryDto: QueryDto<UserEntity>,
    @CompanyId() companyId: number | null,
  ): Promise<Paginated<UserEntity> | UserEntity[]> {
    return this.service.findAll(queryDto, companyId);
  }

  @Get(':id')
  @RequirePermission(
    PermissionCompanyEnum.VIEW_EMPLOYEE_ACCOUNTS,
    PermissionCompanyEnum.VIEW_EMPLOYEE_PROFILE,
  )
  findOne(@Param('id', ParseIntPipe) id: number): Promise<UserResponse | UserEntity | null> {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @RequirePermission(PermissionCompanyEnum.EDIT_EMPLOYEE_ACCOUNT)
  update(
    @Param('id', ParseIntPipe) id: string,
    @Body(HashPasswordPipe) updateUserDto: UpdateUserDto,
  ): Promise<UserResponse | UserEntity> {
    return this.service.update(id, updateUserDto);
  }

  @Delete(':id')
  @RequirePermission(PermissionCompanyEnum.DELETE_EMPLOYEE_ACCOUNT)
  delete(@Param('id') id: string) {
    return this.service.remove(+id, true);
  }

  @Post(':id/upload-avatar')
  @UseInterceptors(FileInterceptor('avatars'))
  async uploadAvatar(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 20 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: /^(image\/png|image\/jpg|image\/jpeg)$/i }), // только изображения
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    const user = this.requestContextService.getUser();
    const foundUser = await this.service.findOne(id, false);

    return this.fileService.uploadFile(foundUser, user, file, false);
  }

  @Post(':id/upload-file')
  @UseInterceptors(FileInterceptor('files'))
  async uploadFile(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileWithMediaSizeValidator({
            default: 20 * 1024 * 1024,
            audio_video: 200 * 1024 * 1024,
          }),
          new FileTypeValidator({
            fileType: new RegExp(
              '^(image/png|image/jpg|image/jpeg|' +
                'application/pdf|application/vnd.ms-excel|' +
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet|' +
                'text/plain|application/msword|' +
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document|' +
                'audio/mpeg|audio/aac|audio/ogg|' +
                'video/mp4|video/webm|video/quicktime)$',
              'i',
            ),
          }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    const user = this.requestContextService.getUser();
    const foundUser = await this.service.findOne(id, false);

    return this.fileService.uploadFile(foundUser, user, file, false);
  }

  @Post('temp-upload-file')
  @UseInterceptors(FileInterceptor('files'))
  async tempUploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileWithMediaSizeValidator({
            default: 20 * 1024 * 1024,
            audio_video: 200 * 1024 * 1024,
          }),
          new FileTypeValidator({
            fileType: new RegExp(
              '^(image/png|image/jpg|image/jpeg|' +
                'application/pdf|application/vnd.ms-excel|' +
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet|' +
                'text/plain|application/msword|' +
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document|' +
                'audio/mpeg|audio/aac|audio/ogg|' +
                'video/mp4|video/webm|video/quicktime)$',
              'i',
            ),
          }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    const user = this.requestContextService.getUser();

    return this.fileService.uploadFile(null, user, file, true);
  }

  @Post(':id/move-file-to-entity')
  async moveFileToEntity(@Param('id', ParseIntPipe) id: number, @Body() dto: { file_id: number }) {
    const foundUser = await this.service.findOne(id, false);

    return this.fileService.moveFileToEntity(foundUser, +dto.file_id);
  }
}
