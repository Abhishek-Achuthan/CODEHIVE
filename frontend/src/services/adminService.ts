import toast from "react-hot-toast";
import * as AdminApi from "../api/endpoints/adminApi";
import { AxiosError } from "axios";
import type {
  ListUsersApiResponse,
  ListMentorApplicationsApiResponse,
  DashboardMetrics,
} from "../shared/types/api/admin";
import { unwrapData, unwrapMessage } from "../shared/utils/responseUnwrapper";

export class AdminService {
  static async listUsers(
    role: string,
    page?: number,
    pageSize?: number,
    sort?: string,
    search?: string
  ): Promise<ListUsersApiResponse> {
    try {
      const response = await AdminApi.getAllUsers(
        role,
        page,
        pageSize,
        sort,
        search
      );
      return unwrapData<ListUsersApiResponse>(response.data);
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  static async updateUserStatus(id: string, status: boolean) {
    try {
      const response = await AdminApi.updateUserStatus(id, status);
      return unwrapMessage(response.data);
    } catch (error) {
      this.handleError(error);
    }
  }

  static async banUser(userId: string, durationInDays: number | null, reason: string) {
    try {
      const response = await AdminApi.banUser(userId, durationInDays, reason);
      return unwrapData(response.data);
    } catch (error) {
      this.handleError(error);
    }
  }

  static async unbanUser(userId: string) {
    try {
      const response = await AdminApi.unbanUser(userId);
      return unwrapData(response.data);
    } catch (error) {
      this.handleError(error);
    }
  }

  static async warnUser(userId: string, reason: string) {
    try {
      const response = await AdminApi.warnUser(userId, reason);
      return unwrapData(response.data);
    } catch (error) {
      this.handleError(error);
    }
  }

  static async listMentorApplications(
    page?: number,
    pageSize?: number,
    search?: string
  ): Promise<ListMentorApplicationsApiResponse> {
    try {
      const response = await AdminApi.getMentorApplications(page, pageSize, search);
      return unwrapData<ListMentorApplicationsApiResponse>(response.data);
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  static async updateMentorStatus(id: string, status: 'approved' | 'rejected') {
    try {
      const response = await AdminApi.updateMentorStatus(id, status);
      return unwrapMessage(response.data);
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  static async getDashboardMetrics(timeFilterUser?: string, timeFilterRevenue?: string): Promise<DashboardMetrics> {
    try {
      const response = await AdminApi.getDashboardMetrics(timeFilterUser, timeFilterRevenue);
      return unwrapData<DashboardMetrics>(response.data);
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  private static handleError(error: unknown) {
    if (error instanceof AxiosError) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } else if (error instanceof Error) {
      toast.error(error.message);
    } else {
      toast.error("Unexpected error");
    }
    throw error;
  }
}
