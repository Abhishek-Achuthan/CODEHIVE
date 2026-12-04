import * as WalletAPI from "../api/endpoints/walletAPI";
import { AxiosError } from "axios";
import { BaseError } from "../shared/errors/BaseError";
import type {
  MyWalletResponse,
  WalletTransaction,
} from "../shared/types/api/wallet";
import { APP_MESSAGES } from "../shared/constants/messages";
import { unwrapData, unwrapPaginated } from "../shared/utils/responseUnwrapper";

export class WalletService {
  static async getMyWallet(): Promise<MyWalletResponse> {
    try {
      const response = await WalletAPI.getMyWallet();
      return unwrapData<MyWalletResponse>(response.data);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  static async getWalletTransactions(page: number = 1, limit: number = 5): Promise<{ items: WalletTransaction[]; totalItems: number; totalPages: number }> {
    try {
      const response = await WalletAPI.getWalletTransactions(page, limit);
      return unwrapPaginated<WalletTransaction>(response.data);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private static handleError(error: unknown): never {
    if (error instanceof AxiosError) {
      const msg = error.response?.data.message || APP_MESSAGES.COMMON.SOMETHING_WENT_WRONG;
      const status = error.response?.status;
      throw new BaseError(msg, status);
    }
    if (error instanceof Error) {
      throw new BaseError(error.message);
    }
    throw new BaseError(APP_MESSAGES.COMMON.UNEXPECTED_ERROR);
  }
}
