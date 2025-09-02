import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  Param,
  ParseFilePipe,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { isEmpty } from 'lodash';
import { DeleteResult } from 'typeorm/query-builder/result/DeleteResult';

import { RequirePermission } from 'src/common/decorators/require-permission.decorator';
import {
  PermissionAllTasksEnum,
  PermissionTaskEnum,
} from 'src/modules/permissions/enums/permission.enum';

import QueryDto from '../../../common/dto/query.dto';
import { Paginated } from '../../../common/interfaces/Paginated';
import { MaxFileWithMediaSizeValidator } from '../../../common/validation/max-file-with-media-size.validator';
import { CompanyId } from '../../../decorators/company_id.decorator';
import { RequestContextService } from '../../als/services/request-context.service';
import { CreateCommentDto } from '../../comments/dto/comment.create.dto';
import { UpdateCommentDto } from '../../comments/dto/comment.update.dto';
import { CommentEntity } from '../../comments/entities/comment.entity';
import { CommentReaction } from '../../comments/enums/comment.reaction.enum';
import { CommentableEntities } from '../../comments/enums/commentable-entities.enum';
import { CommentResponse } from '../../comments/responses/comment.response';
import { CommentService } from '../../comments/services/comment.service';
import { ParseFilesPipe } from '../../files/pipes/parse-files.pipe';
import { TaskSettingsUpdateDto } from '../dto/task-settings.update.dto';
import { TaskCreateDto } from '../dto/task.create.dto';
import { TaskDeleteDto, TaskUpdateDto } from '../dto/task.update.dto';
import { TaskEntity } from '../entities/task.entity';
import { CanCommentGuard } from '../guards/can-comment.guard';
import { TaskSettingsResponse } from '../responses/task-settings.response';
import { TaskStatisticsResponse } from '../responses/task-statistics.response';
import { TasksListResponse } from '../responses/tasks.list.response';
import { TaskSettingsService } from '../services/task-settings.service';
import { TaskService } from '../services/task.service';

@Controller('tasks')
export class TasksController {
  constructor(
    private readonly taskService: TaskService,
    private readonly commentService: CommentService,
    private readonly taskSettingsService: TaskSettingsService,
    private readonly requestContextService: RequestContextService,
  ) {}

  @Get()
  findAll(
    @Query() queryDto: QueryDto<TaskEntity>,
    @CompanyId() companyId: number | null,
  ): Promise<Paginated<TasksListResponse> | TasksListResponse[]> {
    return this.taskService.findAll(queryDto, companyId);
  }

  @Get('/statistics')
  async getStatistics(): Promise<TaskStatisticsResponse> {
    return this.taskService.getStatistics();
  }

  @Get(':task_id')
  @RequirePermission(PermissionAllTasksEnum.VIEW_ALL_TASKS)
  getOne(@Query() queryDto: QueryDto<TaskEntity>, @Param('task_id', ParseIntPipe) task_id: number) {
    return this.taskService.findByParam(
      {
        filters: {
          id: task_id,
          deleted: queryDto?.filters?.deleted,
        },
        relations: [
          'creator',
          'responsible',
          'observers',
          'co_performers',
          'checklists',
          'group',
          'deletion_initiator',
          'regular',
        ],
        morphRelations: [
          'files',
          'creator.photo',
          'responsible.photo',
          'observers.photo',
          'co_performers.photo',
        ],
      } as QueryDto<TaskEntity>,
      null,
    );
  }

  @Get('/user/tasks')
  getUserTasks(@Query() queryDto: QueryDto<TaskEntity>) {
    const user = this.requestContextService.getUser();

    return this.taskService.findUserTasks(queryDto, user);
  }

  @Post()
  @RequirePermission(PermissionTaskEnum.CREATE_TASK)
  create(@Body() dto: TaskCreateDto) {
    const user = this.requestContextService.getUser();

    return this.taskService.create(dto, user);
  }

  @Patch(':task_id')
  update(@Param('task_id', ParseIntPipe) task_id: number, @Body() dto: TaskUpdateDto) {
    const user = this.requestContextService.getUser();

    return this.taskService.update(task_id, dto, user);
  }

  @Delete(':task_id')
  async delete(@Body() dto: TaskDeleteDto, @Param('task_id', ParseIntPipe) task_id: number) {
    return this.taskService.remove(task_id, dto.softDelete);
  }

  @Delete('wastebasket/drop')
  async dropWastebasket() {
    await this.taskService.dropWastebasket();
  }

  @Delete(':task_id/files/:file_id')
  async deleteFile(
    @Param('task_id', ParseIntPipe) task_id: number,
    @Param('file_id', ParseIntPipe) file_id: number,
  ) {
    const user = this.requestContextService.getUser();

    await this.taskService.deleteFile(task_id, file_id, user);
  }

  @Post(':task_id/upload')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'files' }]))
  async uploadFiles(
    @Param('task_id', ParseIntPipe) task_id: number,
    @UploadedFiles(
      new ParseFilesPipe(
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
                  'text/xml|application/xml|' +
                  'application/vnd.openxmlformats-officedocument.wordprocessingml.document|' +
                  'audio/mpeg|audio/aac|audio/ogg|' +
                  'video/mp4|video/webm|video/quicktime)$',
                'i',
              ),
            }),
          ],
        }),
      ),
    )
    files: Express.Multer.File[][],
  ) {
    const user = this.requestContextService.getUser();
    const task = await this.taskService.findOne(task_id, false);

    return this.taskService.uploadFiles(task, user, files);
  }

  @Patch('restore/:task_id')
  async restore(@Param('task_id', ParseIntPipe) task_id: number) {
    await this.taskService.restore(task_id);
  }

  @Get(':task_id/settings')
  async getTaskSettings(
    @Param('task_id', ParseIntPipe) taskId: number,
  ): Promise<TaskSettingsResponse> {
    const user = this.requestContextService.getUser();

    return this.taskSettingsService.getTaskSettingsByUser(user.id, taskId);
  }

  @Patch(':task_id/settings')
  async updateTaskSettings(
    @Param('task_id', ParseIntPipe) taskId: number,
    @Body() dto: TaskSettingsUpdateDto,
  ): Promise<TaskSettingsResponse> {
    const user = this.requestContextService.getUser();

    return this.taskSettingsService.updateTaskSettings(user.id, taskId, dto);
  }

  @Get('comments/:task_id')
  getTaskComments(
    @Param('task_id', ParseIntPipe) taskId: number,
    @Query() queryDto: QueryDto<CommentEntity>,
  ): Promise<Paginated<CommentResponse> | CommentResponse[]> {
    const filters = queryDto.filters || {};

    if (isEmpty(filters)) {
      filters.parentId = null;
    }

    return this.taskService.findAllComments(
      {
        ...queryDto,
        filters: {
          ...filters,
          entityId: taskId,
          entityType: CommentableEntities.TASK,
        },
        morphRelations: CommentEntity.morphRelations,
      },
      taskId,
    );
  }

  @Get('/comments/:comment_id/threads')
  getCommentThreads(
    @Param('comment_id', ParseIntPipe) commentId: number,
    @Query() queryDto: QueryDto<CommentEntity>,
  ): Promise<Paginated<CommentResponse> | CommentResponse[]> {
    const filters = queryDto.filters || {};

    return this.taskService.findCommentTreads(
      {
        ...queryDto,
        filters: {
          ...filters,
        },
        morphRelations: CommentEntity.morphRelations,
      },
      commentId,
    );
  }

  @Post('comments/:task_id')
  @UseGuards(CanCommentGuard)
  createComment(
    @Param('task_id', ParseIntPipe) taskId: number,
    @Body() dto: CreateCommentDto,
  ): Promise<CommentEntity> {
    return this.commentService.createComment(taskId, CommentableEntities.TASK, dto);
  }

  @Put('comments/:comment_id')
  updateComment(
    @Param('comment_id', ParseIntPipe) commentId: number,
    @Body() dto: UpdateCommentDto,
  ): Promise<CommentResponse> {
    return this.commentService.updateComment(commentId, dto);
  }

  @Post('comments/:comment_id/pin')
  togglePin(@Param('comment_id', ParseIntPipe) commentId: number): Promise<CommentEntity> {
    const user = this.requestContextService.getUser();

    return this.commentService.togglePin(commentId, user);
  }

  @Post('comments/:comment_id/result')
  toggleResult(@Param('comment_id', ParseIntPipe) commentId: number): Promise<CommentEntity> {
    const user = this.requestContextService.getUser();

    return this.commentService.toggleResult(commentId, user);
  }

  @Post('comments/:comment_id/view')
  markAsSeen(@Param('comment_id', ParseIntPipe) commentId: number): Promise<void> {
    const user = this.requestContextService.getUser();

    return this.commentService.markAsSeen(commentId, user);
  }

  @Post('comments/:comment_id/reactions/:type')
  addReaction(
    @Param('comment_id', ParseIntPipe) commentId: number,
    @Param('type') type: CommentReaction,
  ): Promise<void> {
    const user = this.requestContextService.getUser();

    return this.commentService.addReaction(commentId, user, type);
  }

  @Delete('comments/:comment_id/reactions/:type')
  removeReaction(
    @Param('comment_id', ParseIntPipe) commentId: number,
    @Param('type') type: CommentReaction,
  ): Promise<void> {
    const user = this.requestContextService.getUser();

    return this.commentService.removeReaction(commentId, user, type);
  }

  @Delete('comments/:comment_id')
  async deleteComment(
    @Param('comment_id', ParseIntPipe) commentId: number,
  ): Promise<CommentEntity | CommentEntity[]> {
    const softDelete = false;

    return await this.commentService.removeOrMarkAsHidden(commentId, softDelete);
  }

  @Post('comments/:comment_id/upload-files')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'files' }]))
  async uploadCommentFiles(
    @Param('comment_id', ParseIntPipe) commentId: number,
    @UploadedFiles(
      new ParseFilesPipe(
        new ParseFilePipe({
          validators: [
            new MaxFileWithMediaSizeValidator({
              default: 10 * 1024 * 1024,
              audio_video: 200 * 1024 * 1024,
            }),
            new FileTypeValidator({
              fileType: new RegExp(
                `^(${[
                  'image/png',
                  'image/jpg',
                  'image/jpeg',
                  'application/pdf',
                  'application/vnd.ms-excel',
                  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                  'text/plain',
                  'text/xml',
                  'application/msword',
                  'audio/mpeg',
                  'audio/aac',
                  'audio/ogg',
                  'video/mp4',
                  'video/webm',
                  'video/quicktime',
                ].join('|')})$`,
                'i',
              ),
            }),
          ],
        }),
      ),
    )
    files: Express.Multer.File[][],
  ) {
    const user = this.requestContextService.getUser();
    const comment = await this.commentService.findOne(commentId, false, []);

    return this.commentService.uploadFiles(comment, user, files);
  }

  @Delete('comments/:comment_id/remove-file/:file_id')
  async deleteCommentFile(
    @Param('comment_id', ParseIntPipe) commentId: number,
    @Param('file_id', ParseIntPipe) fileId: number,
  ): Promise<DeleteResult> {
    return await this.commentService.removeFile(commentId, fileId);
  }
}
