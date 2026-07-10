import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { Subject } from 'rxjs';
import { NotificationType } from '@prisma/client';

export interface NotificationEvent {
  id: string;
  farmId: string | null;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: Date;
}

@Injectable()
export class NotificationsService {
  // Global SSE dispatcher Subject
  private alerts$ = new Subject<NotificationEvent>();

  constructor(private prisma: PrismaService) {}

  // Observable source for SSE connections
  getAlertsObservable() {
    return this.alerts$.asObservable();
  }

  // ==========================================
  // DISPATCH REAL-TIME ALERT
  // ==========================================
  async emit(farmId: string | null, userId: string, title: string, message: string, type: NotificationType) {
    // 1. Persist notification in database
    const notification = await this.prisma.notification.create({
      data: {
        userId,
        farmId,
        title,
        message,
        type,
        isRead: false,
      },
    });

    // 2. Dispatch to SSE subscribers
    this.alerts$.next({
      id: notification.id,
      farmId: notification.farmId,
      userId: notification.userId,
      title: notification.title,
      message: notification.message,
      type: notification.type,
      isRead: notification.isRead,
      createdAt: notification.createdAt,
    });

    return notification;
  }

  // ==========================================
  // GET HISTORICAL NOTIFICATIONS FOR USER
  // ==========================================
  async findAll(farmId: string, userId: string) {
    return this.prisma.notification.findMany({
      where: {
        userId,
        OR: [
          { farmId },
          { farmId: null }
        ]
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  // ==========================================
  // MARK INDIVIDUAL READ
  // ==========================================
  async markAsRead(id: string, userId: string) {
    const record = await this.prisma.notification.findUnique({ where: { id } });
    if (!record || record.userId !== userId) {
      throw new Error('Notification not found');
    }

    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }

  // ==========================================
  // MARK ALL READ
  // ==========================================
  async markAllAsRead(farmId: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: {
        userId,
        OR: [
          { farmId },
          { farmId: null }
        ],
        isRead: false,
      },
      data: { isRead: true },
    });
  }
}
