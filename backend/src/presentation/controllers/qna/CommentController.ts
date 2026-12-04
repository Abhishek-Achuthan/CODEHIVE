import { injectable } from 'tsyringe';
import { Request, Response, NextFunction } from 'express';
import { CreateCommentUseCase } from '../../../application/useCase/qna/CreateCommentUseCase';
import { GetCommentsUseCase } from '../../../application/useCase/qna/GetCommentsUseCase';
import { UpdateCommentUseCase } from '../../../application/useCase/qna/UpdateCommentUseCase';
import { DeleteCommentUseCase } from '../../../application/useCase/qna/DeleteCommentUseCase';
import { ResponseFormatter } from '../../../shared/response/ResponseFormatter';

@injectable()
export class CommentController {
  constructor(
    private createCommentUseCase: CreateCommentUseCase,
    private getCommentsUseCase: GetCommentsUseCase,
    private updateCommentUseCase: UpdateCommentUseCase,
    private deleteCommentUseCase: DeleteCommentUseCase
  ) {}

  async handleCreateComment(req: Request, res: Response, next: NextFunction) {
    try {
      const answerId = req.params.answerId as string;
      const { content } = req.body;
      const authorId = req.user?.id as string;

      if (!content || !content.trim()) {
         return res.status(400).json({ success: false, message: 'Content is required' });
      }

      const comment = await this.createCommentUseCase.execute(answerId, authorId, content.trim());
      return ResponseFormatter.sendCreated(res, comment);
    } catch (error) {
      next(error);
    }
  }

  async handleGetComments(req: Request, res: Response, next: NextFunction) {
    try {
      const answerId = req.params.answerId as string;
      const comments = await this.getCommentsUseCase.execute(answerId);
      return ResponseFormatter.sendSuccess(res, comments);
    } catch (error) {
      next(error);
    }
  }

  async handleUpdateComment(req: Request, res: Response, next: NextFunction) {
    try {
      const commentId = req.params.commentId as string;
      const { content } = req.body;
      const authorId = req.user?.id as string;

      if (!content || !content.trim()) {
         return res.status(400).json({ success: false, message: 'Content is required' });
      }

      const comment = await this.updateCommentUseCase.execute(commentId, authorId, content.trim());
      return ResponseFormatter.sendSuccess(res, comment);
    } catch (error) {
      next(error);
    }
  }

  async handleDeleteComment(req: Request, res: Response, next: NextFunction) {
    try {
      const commentId = req.params.commentId as string;
      const authorId = req.user?.id as string;

      await this.deleteCommentUseCase.execute(commentId, authorId);
      return ResponseFormatter.sendNoContent(res);
    } catch (error) {
      next(error);
    }
  }
}
