import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request, Response, NextFunction, Request as RequestType } from 'express';
import { DataSource } from 'typeorm';

import { RequestContextService } from '../../als/services/request-context.service';
import { FileEntity } from '../../files/entities/file.entity';
import { DocumentsType } from '../../files/enums/documents.type';
import { GroupInvitationStatus } from '../../groups/enums/group-invitation.status.enum';
import { UserEntity } from '../../users/entities/user.entity';
import { AuthService } from '../auth.service';
import { SessionRepository } from '../repositories/session.repository';

@Injectable()
export class JwtAuthMiddleware implements NestMiddleware {
  constructor(
    private readonly jwtService: JwtService,
    private readonly authService: AuthService,
    private readonly sessionRepository: SessionRepository,
    private readonly dataSource: DataSource,
    private readonly requestContextService: RequestContextService,
  ) {}

  async use(request: Request, response: Response, next: NextFunction) {
    const token = this.extractJWT(request);

    if (!token) {
      throw new UnauthorizedException();
    }

    try {
      const device = this.authService.getUserDevice(request.headers['user-agent']);
      const session = await this.sessionRepository.findOne({
        where: { access_token: token, device: device },
      });

      if (!session) {
        throw new UnauthorizedException('Invalid token');
      }

      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.SECRET_JWT_TOKEN,
        ignoreExpiration: true,
      });

      if (this.isTokenExpired(payload)) {
        const refreshTokenPayload = await this.jwtService.verifyAsync(session.refresh_token, {
          secret: process.env.SECRET_JWT_TOKEN,
          ignoreExpiration: true,
        });

        if (!this.isTokenExpired(refreshTokenPayload)) {
          const newAccessToken = this.jwtService.sign(
            {
              sub: payload.sub,
              phone: payload.phone,
              email: payload.email,
              company_id: payload.company_id,
              role_id: payload.role_id,
              timestamp: Date.now(),
            },
            {
              expiresIn: '10h',
            },
          );

          session.access_token = newAccessToken;

          await this.sessionRepository.save(session);
          response.setHeader('New-Authorization', `Bearer ${newAccessToken}`);
        } else {
          await this.sessionRepository.delete({
            id: session.id,
          });
          throw new UnauthorizedException();
        }
      }

      const user = await this.dataSource
        .getRepository(UserEntity)
        .createQueryBuilder('user')
        .leftJoinAndMapOne(
          'user.photo',
          FileEntity,
          'photo',
          `user.id = photo.entity_id and photo.entity_type = :entityType and photo.type = :photoType`,
          {
            entityType: 'UserEntity',
            photoType: DocumentsType.AVATARS,
          },
        )
        .leftJoinAndSelect('user.sessions', 'sessions', 'sessions.id = :sessionId', {
          sessionId: session.id,
        })
        .leftJoinAndSelect('user.role', 'role')
        .leftJoinAndSelect('role.permissions', 'permissions', 'permissions.name IS NOT NULL')
        .leftJoinAndSelect(
          'user.group_invitations',
          'group_invitations',
          'group_invitations.status IN (:...invitationStatuses) AND group_invitations.user_id = user.id',
          {
            invitationStatuses: [GroupInvitationStatus.MEMBER, GroupInvitationStatus.INVITED],
          },
        )
        .select([
          'user',
          'role',
          'photo',
          'sessions',
          'permissions.name',
          'group_invitations.group_id',
          'group_invitations.role',
        ])
        .where('user.id = :id', { id: payload.sub })
        .leftJoinAndSelect('user.subordinates', 'subordinates')
        .getOne();

      if (!user) {
        throw new UnauthorizedException('User does not exist');
      }

      this.requestContextService.run(user, () => next());
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  private isTokenExpired(payload: any): boolean {
    return payload.exp && payload.exp < Math.floor(Date.now() / 1000);
  }

  private extractJWT(req: RequestType): string | undefined {
    const [type, token] = req.headers.authorization?.split(' ') ?? [];

    return type === 'Bearer' ? token : undefined;
  }
}
