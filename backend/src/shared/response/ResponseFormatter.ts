import { Response } from 'express';
import { HttpStatus } from '../httpStatusCode';
import type {
  SuccessResponse,
  CreatedResponse,
  PaginatedResponse,
} from './types';


export class ResponseFormatter {
  static sendSuccess<T>(
    res: Response,
    data?: T,
    message?: string,
  ): Response {
    const body: SuccessResponse<T> = {
      success: true,
      message: message ?? 'Request completed successfully',
    };

    if (data !== undefined) {
      body.data = data;
    }

    return res.status(HttpStatus.OK).json(body);
  }

  static sendCreated<T>(
    res: Response,
    data: T,
    message?: string,
  ): Response {
    const body: CreatedResponse<T> = {
      success: true,
      message: message ?? 'Resource created successfully',
      data,
    };

    return res.status(HttpStatus.Created).json(body);
  }

  static sendPaginated<T>(
    res: Response,
    paginationResult: {
      items: T[];
      totalItems: number;
      totalPages: number;
    },
    message?: string,
    currentPage?: number,
    itemsPerPage?: number,
  ): Response {
    const page = currentPage ?? 1;
    const perPage = itemsPerPage ?? paginationResult.items.length;

    const body: PaginatedResponse<T> = {
      success: true,
      message: message ?? 'Data retrieved successfully',
      data: {
        items: paginationResult.items,
        totalItems: paginationResult.totalItems,
        totalPages: paginationResult.totalPages,
      },
      pagination: {
        totalItems: paginationResult.totalItems,
        totalPages: paginationResult.totalPages,
        currentPage: page,
        itemsPerPage: perPage,
      },
    };

    return res.status(HttpStatus.OK).json(body);
  }

  static sendNoContent(res: Response): Response {
    return res.status(HttpStatus.NoContent).send();
  }
}
