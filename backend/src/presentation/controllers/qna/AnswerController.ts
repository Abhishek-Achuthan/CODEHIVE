import { injectable, inject } from 'tsyringe';
import { Request, Response, NextFunction } from 'express';
import sanitizeHtml from 'sanitize-html';
import type { IPostAnswerUseCase } from '../../../application/useCase/interface/qna/IPostAnswerUseCase';
import { RESPONSE_MESSAGES } from '../../../shared/constants/responseMessage';
import type { IListAnswerUseCase } from '../../../application/useCase/interface/qna/IListAnswerUseCase';
import { AnswerSort } from '../../../domain/types/AnswerSort';
import { ResponseFormatter } from '../../../shared/response/ResponseFormatter';
import {
  PostAnswerSchema,
  AnswerListSchema,
  EditAnswerSchema,
  ValidAnswerIdSchema,
  VoteAnswerSchema,
} from '../../validation/qnaValidations';
import type { IEditAnswerUseCase } from '../../../application/useCase/interface/qna/IEditAnswerUseCase';
import { IEditAnswerInputDTO } from '../../../application/dto/AnswerDTO';
import type { IGetAnswerUseCase } from '../../../application/useCase/interface/qna/IGetAnswerUseCase';
import type { IVoteAnswerUseCase } from '../../../application/useCase/interface/qna/IVoteAnswerUseCase';
import type { IDeleteAnswerUseCase } from '../../../application/useCase/interface/qna/IDeleteAnswerUseCase';

@injectable()
export class AnswerController {
  constructor(
    @inject('IPostAnswerUseCase')
    private readonly _postAnswerUseCase: IPostAnswerUseCase,
    @inject('IListAnswerUseCase')
    private readonly _listAnswerUseCase: IListAnswerUseCase,
    @inject('IEditAnswerUseCase')
    private readonly _editAnswerUseCase: IEditAnswerUseCase,
    @inject('IGetAnswerUseCase')
    private readonly _getAnswerUseCase: IGetAnswerUseCase,
    @inject('IVoteAnswerUseCase')
    private readonly _voteAnswerUseCase: IVoteAnswerUseCase,
    @inject('IDeleteAnswerUseCase')
    private readonly _deleteAnswerUseCase: IDeleteAnswerUseCase
  ) {}

  async handlePostAnswer(req: Request, res: Response, next: NextFunction) {
    try {
      const { questionId } = req.params;
      const validated = PostAnswerSchema.parse({
        questionId,
        answerText: req.body.answerText,
      });

      const cleanHtml = sanitizeHtml(validated.answerText, {
        allowedTags: sanitizeHtml.defaults.allowedTags.concat([
          'img',
          'pre',
          'code',
        ]),
        allowedAttributes: {
          ...sanitizeHtml.defaults.allowedAttributes,
          img: ['src', 'alt'],
          a: ['href', 'target', 'rel'],
        },
      });

      const answeredBy = req.user.id

      const data = await this._postAnswerUseCase.execute({
        answeredBy,
        questionId: validated.questionId,
        answerText: cleanHtml,
      });

      return ResponseFormatter.sendCreated(res, data, RESPONSE_MESSAGES.QA.ANSWER_POSTED);
    } catch (error) {
      next(error);
    }
  }

  async handleListAnswers(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = AnswerListSchema.parse({
        questionId: req.params.questionId,
        ...req.query,
      });

      const data = await this._listAnswerUseCase.execute({
        questionId: validated.questionId,
        page: validated.page,
        limit: validated.limit,
        sortBy: validated.sortBy as AnswerSort,
        ...(validated.search ? { search: validated.search } : {}),
      });

      return ResponseFormatter.sendPaginated(res, data, undefined, validated.page, validated.limit);
    } catch (error) {
      next(error);
    }
  }

  async handleEditAnswer(req: Request, res: Response, next: NextFunction) {
    try {
      const { answerId } = ValidAnswerIdSchema.parse({
        answerId: req.params.answerId,
      });
      const userId = req.user.id;

      const validated = EditAnswerSchema.parse({
        answerText: req.body.answerText,
        version: req.body.version,
      });

      const cleanHtml = sanitizeHtml(validated.answerText, {
        allowedTags: sanitizeHtml.defaults.allowedTags.concat([
          'img',
          'pre',
          'code',
        ]),
        allowedAttributes: {
          ...sanitizeHtml.defaults.allowedAttributes,
          img: ['src', 'alt'],
          a: ['href', 'target', 'rel'],
        },
      });

      const data: IEditAnswerInputDTO = {
        answerText: cleanHtml,
        version: validated.version,
        userId,
        answerId,
      };

      const updatedAns = await this._editAnswerUseCase.execute(data);

      return ResponseFormatter.sendSuccess(res, updatedAns, RESPONSE_MESSAGES.QA.ANSWER_UPDATED);
    } catch (error) {
      next(error);
    }
  }

  async handleGetAnswer(req: Request, res: Response, next: NextFunction) {
    try {
      const { answerId } = ValidAnswerIdSchema.parse({
        answerId: req.params.answerId,
      });

      const data = await this._getAnswerUseCase.execute(answerId);

      return ResponseFormatter.sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }

  async handleVoteAnswer(req: Request, res: Response, next: NextFunction) {
    try {
      const { answerId } = ValidAnswerIdSchema.parse({ answerId: req.params.answerId });
      const { value } = VoteAnswerSchema.parse(req.body);

      const userId = req.user.id;

      const result = await this._voteAnswerUseCase.execute(answerId, userId, value);

      return ResponseFormatter.sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async handleDeleteAnswer(req: Request, res: Response, next: NextFunction) {
    try {
      const { answerId } = ValidAnswerIdSchema.parse({ answerId: req.params.answerId });
      const userId = req.user.id;
      await this._deleteAnswerUseCase.execute(userId, answerId);
      return ResponseFormatter.sendNoContent(res);
    } catch (error) {
      next(error);
    }
  }
}
