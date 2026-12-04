import { inject, injectable } from 'tsyringe';
import { Request, Response, NextFunction } from 'express';
import type { IBookSessionWithStripeUseCase } from '../../../application/useCase/interface/session/IBookSessionWithStripeUseCase';
import type { IBookSessionWithWalletUseCase } from '../../../application/useCase/interface/session/IBookSessionWithWalletUseCase';
import type { IGetBookedSessionsUseCase } from '../../../application/useCase/interface/session/IGetBookedSessionsUseCase';
import type { ICancelSessionUseCase } from '../../../application/useCase/interface/session/ICancelSessionUseCase';
import type { ICancelBookingReservationUseCase } from '../../../application/useCase/interface/session/ICancelBookingReservationUseCase';
import type { IGetBookingReservationStatusUseCase } from '../../../application/useCase/interface/session/IGetBookingReservationStatusUseCase';
import type { IAddReviewUseCase } from '../../../application/useCase/interface/session/IAddReviewUseCase';
import {
  bookingReservationParamsSchema,
  bookedSessionsQuerySchema,
  bookSessionWithStripeSchema,
} from '../../validation/paymentValidation';
import { ResponseFormatter } from '../../../shared/response/ResponseFormatter';

@injectable()
export class SessionController {
  constructor(
    @inject('IBookSessionWithStripeUseCase')
    private readonly _bookSessionWithStripe: IBookSessionWithStripeUseCase,
    @inject('IBookSessionWithWalletUseCase')
    private readonly _bookSessionWithWallet: IBookSessionWithWalletUseCase,
    @inject('IGetBookedSessionsUseCase')
    private readonly _getBookedSessions: IGetBookedSessionsUseCase,
    @inject('ICancelSessionUseCase')
    private readonly _cancelSession: ICancelSessionUseCase,
    @inject('ICancelBookingReservationUseCase')
    private readonly _cancelBookingReservation: ICancelBookingReservationUseCase,
    @inject('IGetBookingReservationStatusUseCase')
    private readonly _getBookingReservationStatus: IGetBookingReservationStatusUseCase,
    @inject('IAddReviewUseCase')
    private readonly _addReview: IAddReviewUseCase
  ) {}

  async handleBookSessionWithStripe(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { id } = req.user;
      const parsed = bookSessionWithStripeSchema.parse(req.body);
      const result = await this._bookSessionWithStripe.execute({
        userId: id,
        mentorId: parsed.mentorId,
        date: parsed.date,
        startTime: parsed.startTime,
        endTime: parsed.endTime,
        topic: parsed.topic,
        clientRequestId: parsed.clientRequestId,
      });
      ResponseFormatter.sendCreated(res, result);
    } catch (error) {
      next(error);
    }
  }

  async handleBookSessionWithWallet(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { id } = req.user;
      const result = await this._bookSessionWithWallet.execute({
        userId: id,
        ...req.body,
      });
      ResponseFormatter.sendCreated(res, result);
    } catch (error) {
      next(error);
    }
  }

  async handleGetBookedSessions(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { id } = req.user;
      const params = bookedSessionsQuerySchema.parse(req.query);
      const result = await this._getBookedSessions.execute(id, params);
      ResponseFormatter.sendPaginated(res, result, undefined, params.page, params.limit);
    } catch (error) {
      next(error);
    }
  }

  async handleGetBookingReservationStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { id } = req.user;
      const params = bookingReservationParamsSchema.parse(req.params);
      const result = await this._getBookingReservationStatus.execute(
        params.id,
        id
      );
      ResponseFormatter.sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async handleCancelSession(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.user;
      const sessionId = req.params.id;
      const result = await this._cancelSession.execute(sessionId!, id);
      ResponseFormatter.sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async handleCancelBookingReservation(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { id } = req.user;
      const params = bookingReservationParamsSchema.parse(req.params);
      const result = await this._cancelBookingReservation.execute(params.id, id);
      ResponseFormatter.sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async handleAddReview(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.user;
      const { id: sessionId } = req.params;
      const { rating, reviewText } = req.body;
      const result = await this._addReview.execute({
        sessionId: sessionId!,
        mentorId: '', // Use case fetches mentorId from session
        studentId: id,
        rating,
        reviewText
      });
      ResponseFormatter.sendCreated(res, result);
    } catch (error) {
      next(error);
    }
  }
}
