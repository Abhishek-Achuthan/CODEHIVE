import { AxiosError } from "axios";

import * as AuthApi from "../api/endpoints/authAPI";
import type * as AuthType from "../shared/types/api/auth";

import { BaseError } from "../shared/errors/BaseError";
import { APP_MESSAGES } from "../shared/constants/messages";
import { unwrapData, unwrapMessage } from "../shared/utils/responseUnwrapper";

interface MessageResponse {
  message: string;
}

export class AuthService {
  static async register(otp: string, data: AuthType.RegisterData): Promise<MessageResponse> {
    try {
      const response = await AuthApi.registerUser(otp, data);
      const message = unwrapMessage(response.data);
      return { message };
    } catch (error) {
      this.handleError(error); 
      throw error;
    }
  }

  static async login(data: AuthType.LoginData): Promise<{ user: AuthType.UserApi; accessToken: string; message: string }> {
    try {
      const response = await AuthApi.userLogin(data);
      const envelope = response.data as Record<string, unknown>;
      const message = typeof envelope?.message === 'string' ? envelope.message : '';
      const inner = unwrapData<{ user: AuthType.UserApi; accessToken: string }>(response.data);
      return { ...inner, message };
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  static async sendOtp(data: AuthType.OTPData): Promise<MessageResponse> {
    try {
      const response = await AuthApi.sendOTP(data);
      const message = unwrapMessage(response.data);
      return { message };
    } catch (error) {
      this.handleError(error)
      throw error
    }
  }

  static async resendOtp(id: string): Promise<MessageResponse> {
    try {
      const response = await AuthApi.resendOTP(id);
      const message = unwrapMessage(response.data);
      return { message };
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  static async forgotPasswordSendOtp(data: AuthType.ForgotPasswordData): Promise<MessageResponse> {
    try {
      const response = await AuthApi.forgotPasswordSendOtp(data);
      const message = unwrapMessage(response.data);
      return { message };
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  static async forgotPasswordVerifyOtp(otp: string, email: string): Promise<{ verified: boolean; message: string }> {
    try {
      const response = await AuthApi.forgotPasswordVerifyOtp(otp, email);
      const envelope = response.data as Record<string, unknown>;
      const message = typeof envelope?.message === 'string' ? envelope.message : '';
      const inner = unwrapData<boolean>(response.data);
      return { verified: inner, message };
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  static async resetPassword(data: AuthType.ResetPasswordData): Promise<MessageResponse> {
    try {
      const response = await AuthApi.resetPassword(data);
      const message = unwrapMessage(response.data);
      return { message };
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  static async changePassword(data:AuthType.changePasswordData): Promise<MessageResponse> {
    try {
      const response = await AuthApi.changePassword(data);
      const message = unwrapMessage(response.data);
      return { message };
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  static async setPassword(data: AuthType.SetPasswordData): Promise<MessageResponse> {
    try {
      const response = await AuthApi.setPassword(data);
      const message = unwrapMessage(response.data);
      return { message };
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  static async logout() {
    try {
      await AuthApi.userLogout()
    } catch (error) {
      this.handleError(error);
    }
  }

  static async googleLogin(idToken:string): Promise<{ user: AuthType.UserApi; accessToken: string; message: string }> {
    try {
      const response = await AuthApi.googleLogin(idToken);
      const envelope = response.data as Record<string, unknown>;
      const message = typeof envelope?.message === 'string' ? envelope.message : '';
      const inner = unwrapData<{ user: AuthType.UserApi; accessToken: string }>(response.data);
      return { ...inner, message };
    } catch (error) {
      this.handleError(error)
      throw error;
    }
  }

  static initiateGithubOAuth() {
    window.location.href = `${import.meta.env.VITE_API_BASE_URL}/auth/github`;
  }

  private static handleError(error: unknown) {
    if (error instanceof AxiosError) {
      const msg = error.response?.data?.message || APP_MESSAGES.COMMON.SOMETHING_WENT_WRONG;
      const status = error.response?.status;
      throw new BaseError(msg,status);
    }
    if(error instanceof Error) {
      throw new BaseError(error.message);
    } 
    throw new BaseError(APP_MESSAGES.COMMON.UNEXPECTED_ERROR);
  }
}
