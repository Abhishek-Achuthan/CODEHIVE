import { inject, injectable } from 'tsyringe';
import type { IListUsersUseCase } from '../../../application/useCase/interface/admin/IListUsersUseCase';
import { NextFunction, Request, Response } from 'express';
import { UserRole } from '../../../domain/types/UserRole';
import { HttpStatus } from '../../../shared/httpStatusCode';
import type { IUpdateUserStatusUseCase } from '../../../application/useCase/interface/admin/IUpdateUserStatusUseCase';
import { RESPONSE_MESSAGES } from '../../../shared/constants/responseMessage';
import { ERROR_MESSAGES } from '../../../shared/constants/errorMessages';
import { ResponseFormatter } from '../../../shared/response/ResponseFormatter';
import { type IListMentorApplicationUseCase } from '../../../application/useCase/interface/admin/IListMentorApplicationUseCase';
import { type IUpdateMentorStatusUseCase } from '../../../application/useCase/interface/admin/IUpdateMentorStatusUseCase';
import type { IGetAdminReportsUseCase } from '../../../application/useCase/interface/admin/IGetAdminReportsUseCase';
import type { IUpdateReportStatusUseCase } from '../../../application/useCase/interface/admin/IUpdateReportStatusUseCase';
import type { IGetAdminRoomChatHistoryUseCase } from '../../../application/useCase/interface/admin/IGetAdminRoomChatHistoryUseCase';
import type { IBanUserUseCase } from '../../../application/useCase/interface/admin/IBanUserUseCase';
import type { IUnbanUserUseCase } from '../../../application/useCase/interface/admin/IUnbanUserUseCase';
import type { IWarnUserUseCase } from '../../../application/useCase/interface/admin/IWarnUserUseCase';
import type { IGetDashboardMetricsUseCase } from '../../../application/useCase/interface/admin/IGetDashboardMetricsUseCase';

@injectable()
export class AdminController {
  constructor(
    @inject('IListUsersUseCase')
    private readonly _listUsers: IListUsersUseCase,
    @inject('IUpdateUserStatusUseCase')
    private readonly _updateUserStatusUseCase: IUpdateUserStatusUseCase,
    @inject('IListMentorApplicationUseCase')
    private readonly _listMentorApplicationUseCase: IListMentorApplicationUseCase,
    @inject('IUpdateMentorStatusUseCase')
    private readonly _updateMentorStatusUseCase: IUpdateMentorStatusUseCase,
    @inject('IGetAdminReportsUseCase')
    private readonly _getAdminReportsUseCase: IGetAdminReportsUseCase,
    @inject('IUpdateReportStatusUseCase')
    private readonly _updateReportStatusUseCase: IUpdateReportStatusUseCase,
    @inject('IGetAdminRoomChatHistoryUseCase')
    private readonly _getAdminRoomChatHistoryUseCase: IGetAdminRoomChatHistoryUseCase,
    @inject('IBanUserUseCase')
    private readonly _banUserUseCase: IBanUserUseCase,
    @inject('IUnbanUserUseCase')
    private readonly _unbanUserUseCase: IUnbanUserUseCase,
    @inject('IWarnUserUseCase')
    private readonly _warnUserUseCase: IWarnUserUseCase,
    @inject('IGetDashboardMetricsUseCase')
    private readonly _getDashboardMetricsUseCase: IGetDashboardMetricsUseCase,
  ) { }

  async handleListUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        role,
        page = '1',
        pageSize = '10',
        sort = 'createdAt',
        search = '',
      } = req.query;

      const data = await this._listUsers.execute(
        role as UserRole,
        Number(page),
        Number(pageSize),
        sort as string,
        search as string
      );

      return ResponseFormatter.sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }

  async handleUpdateUserStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { id, status } = req.body;

      await this._updateUserStatusUseCase.execute(id, status);

      ResponseFormatter.sendSuccess(res, undefined, RESPONSE_MESSAGES.ADMIN.USER_STATUS_UPDATE);
    } catch (error) {
      next(error);
    }
  }

  async handleListMentorApplications(req: Request, res: Response, next: NextFunction) {

    try {
      const { pageSize, currentPage, search } = req.query;

      const data = await this._listMentorApplicationUseCase.execute(Number(currentPage), Number(pageSize), String(search));

      ResponseFormatter.sendSuccess(res, data)
    } catch (error) {
      next(error);
    }
  }

  async handleUpdateMentorStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id, status } = req.body;

      if (!id || !status || (status !== 'approved' && status !== 'rejected')) {
        return res
          .status(HttpStatus.OK)
          .json({ message: ERROR_MESSAGES.ADMIN.INVALID_MENTOR_STATUS_REQUEST });
      }

      await this._updateMentorStatusUseCase.execute(id, status);

      ResponseFormatter.sendSuccess(
        res,
        undefined,
        status === 'approved'
          ? RESPONSE_MESSAGES.ADMIN.MENTOR_APPLICATION_APPROVED
          : RESPONSE_MESSAGES.ADMIN.MENTOR_APPLICATION_REJECTED,
      );
    } catch (error) {
      next(error);
    }
  }

  async handleListReports(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      
      const data = await this._getAdminReportsUseCase.execute(page, limit);
      ResponseFormatter.sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }

  async handleUpdateReportStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!id) {
        return res.status(HttpStatus.BadRequest).json({ message: 'Missing report id' });
      }
      
      const adminId = req.user?.id as string;
      const updated = await this._updateReportStatusUseCase.execute(id as string, status, adminId);
      ResponseFormatter.sendSuccess(res, updated);
    } catch (error) {
      next(error);
    }
  }

  async handleGetRoomChatHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const { roomId } = req.params;
      
      if (!roomId) {
        return res.status(HttpStatus.BadRequest).json({ message: 'Missing room id' });
      }
      
      const messages = await this._getAdminRoomChatHistoryUseCase.execute(roomId as string);
      ResponseFormatter.sendSuccess(res, messages);
    } catch (error) {
      next(error);
    }
  }

  async handleBanUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const { durationInDays, reason } = req.body;
      const adminId = req.user?.id as string;

      if (!userId || !reason) {
        return res.status(HttpStatus.BadRequest).json({ message: 'Missing userId or reason' });
      }

      const updatedUser = await this._banUserUseCase.execute(userId, durationInDays || null, reason, adminId);
      ResponseFormatter.sendSuccess(res, updatedUser);
    } catch (error) {
      next(error);
    }
  }

  async handleUnbanUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;

      if (!userId) {
        return res.status(HttpStatus.BadRequest).json({ message: 'Missing userId' });
      }

      const updatedUser = await this._unbanUserUseCase.execute(userId);
      ResponseFormatter.sendSuccess(res, updatedUser);
    } catch (error) {
      next(error);
    }
  }

  async handleWarnUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const { reason } = req.body;

      if (!userId || !reason) {
        return res.status(HttpStatus.BadRequest).json({ message: 'Missing userId or reason' });
      }

      const updatedUser = await this._warnUserUseCase.execute(userId, reason);
      ResponseFormatter.sendSuccess(res, updatedUser);
    } catch (error) {
      next(error);
    }
  }

  async handleGetDashboardMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const timeFilterUser = req.query.timeFilterUser as string || '30';
      const timeFilterRevenue = req.query.timeFilterRevenue as string || '30';
      const data = await this._getDashboardMetricsUseCase.execute(timeFilterUser, timeFilterRevenue);
      ResponseFormatter.sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }
}
