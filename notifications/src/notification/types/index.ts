import { NotificationCategory } from '@prisma/client';

export interface TriggeredByUserInfo {
  firstName: string;
  lastName: string;
  photo?: string;
}

export interface CategorySettings {
  enabled: boolean;
  sound: boolean;
  popup: boolean;
  events: Record<string, boolean>;
}

export interface NotificationSettings
  extends Record<NotificationCategory, CategorySettings> {}

export const NOTIFICATION_EVENTS = {
  [NotificationCategory.TASK]: {
    CREATED_AS_CREATOR: 'created_as_creator',
    CREATED_AS_RESPONSIBLE: 'created_as_responsible',
    CREATED_AS_CO_PERFORMER: 'created_as_co_performer',
    CREATED_AS_OBSERVER: 'created_as_observer',
    STATUS_DELETED: 'status_deleted',
  },
  [NotificationCategory.GROUP]: {
    ADDED_TO_GROUP_IN_DEPARTMENT: 'added_to_group_in_department',
  },
  [NotificationCategory.NEW_USER]: {
    USER_CREATED: 'user_created',
  },
  [NotificationCategory.EVENTS]: {
    USER_FIRED: 'user_fired',
  },
} as const;

export type NotificationEventKeys<T extends NotificationCategory> =
  T extends keyof typeof NOTIFICATION_EVENTS
    ? keyof (typeof NOTIFICATION_EVENTS)[T]
    : never;

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  [NotificationCategory.NEW_USER]: {
    enabled: true,
    sound: true,
    popup: true,
    events: {
      [NOTIFICATION_EVENTS[NotificationCategory.NEW_USER].USER_CREATED]: false,
    },
  },
  [NotificationCategory.COMMENT_TAG]: {
    enabled: true,
    sound: true,
    popup: true,
    events: {},
  },
  [NotificationCategory.TASK]: {
    enabled: true,
    sound: true,
    popup: true,
    events: {
      [NOTIFICATION_EVENTS[NotificationCategory.TASK].CREATED_AS_CREATOR]: true,
      [NOTIFICATION_EVENTS[NotificationCategory.TASK].CREATED_AS_RESPONSIBLE]:
        true,
      [NOTIFICATION_EVENTS[NotificationCategory.TASK].CREATED_AS_CO_PERFORMER]:
        true,
      [NOTIFICATION_EVENTS[NotificationCategory.TASK].CREATED_AS_OBSERVER]:
        true,
      [NOTIFICATION_EVENTS[NotificationCategory.TASK].STATUS_DELETED]: true,
    },
  },
  [NotificationCategory.THANKS]: {
    enabled: true,
    sound: true,
    popup: true,
    events: {},
  },
  [NotificationCategory.GROUP]: {
    enabled: true,
    sound: true,
    popup: true,
    events: {
      [NOTIFICATION_EVENTS[NotificationCategory.GROUP]
        .ADDED_TO_GROUP_IN_DEPARTMENT]: true,
    },
  },
  [NotificationCategory.NEWS]: {
    enabled: true,
    sound: true,
    popup: true,
    events: {},
  },
  [NotificationCategory.EVENTS]: {
    enabled: true,
    sound: true,
    popup: true,
    events: {
      [NOTIFICATION_EVENTS[NotificationCategory.EVENTS].USER_FIRED]: false,
    },
  },
  [NotificationCategory.PRIORITY]: {
    enabled: true,
    sound: true,
    popup: true,
    events: {},
  },
};
