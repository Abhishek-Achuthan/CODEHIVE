import { NextFunction, Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import type { INotificationService } from '../../../application/ports/notifications/INotificationService';
import { HttpStatus } from '../../../shared/httpStatusCode';
import { ResponseFormatter } from '../../../shared/response/ResponseFormatter';

@injectable()
export class NotificationController {
  constructor(
    @inject('INotificationService') private readonly _notificationService: INotificationService
  ) {}

  async getUserNotifications(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
         res.status(HttpStatus.Unauthorized).json({ message: 'Unauthorized' });
         return;
      }
      
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const result = await this._notificationService.getUserNotifications(userId, page, limit);

      ResponseFormatter.sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async markAsRead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      const { id } = req.params;

      if (!userId || !id) {
         res.status(HttpStatus.Unauthorized).json({ message: 'Unauthorized or missing ID' });
         return;
      }

      await this._notificationService.markAsRead(id, userId);

      ResponseFormatter.sendSuccess(res, undefined, 'Notification marked as read');
    } catch (error) {
      next(error);
    }
  }

  async markAllAsRead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
         res.status(HttpStatus.Unauthorized).json({ message: 'Unauthorized' });
         return;
      }

      await this._notificationService.markAllAsRead(userId);

      ResponseFormatter.sendSuccess(res, undefined, 'All notifications marked as read');
    } catch (error) {
      next(error);
    }
  }
}
