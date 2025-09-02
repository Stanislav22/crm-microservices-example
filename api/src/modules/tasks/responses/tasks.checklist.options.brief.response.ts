import { Column, PrimaryGeneratedColumn } from 'typeorm';
import { Expose, Transform, Type } from 'class-transformer';
import { TasksChecklistEntity } from '../entities/tasks.checklist.entity';
import { dateTimeFormat } from '../../../helpers/date.transform';


export  class TasksChecklistOptionsBriefResponse{

  @Expose()
  title: string

  @Expose()
  done: boolean

  @Expose()
  order: number

  @Expose()
  created_at: Date;
}