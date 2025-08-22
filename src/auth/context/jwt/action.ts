import axios, { endpoints } from 'src/lib/axios';

import { setSession } from './utils';
import { JWT_STORAGE_KEY } from './constant';

// ----------------------------------------------------------------------

export type SignInParams = {
  phone: string;
};

export type VerifyCodeParams = {
  phone: string;
  code: string;
  password: string;
};

export type SignUpParams = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
};

export type LoginResponse = {
  result: {
    phone: string;
    codeExpiration: string;
    code: string;
  };
  success: boolean;
  message: string;
  code: number;
};

export type VerifyCodeResponse = {
  result: {
    token: string;
    refreshToken: string;
    expiration: string;
    refreshTokenExpiration: string;
  };
  success: boolean;
  message: string;
  code: number;
};

/** **************************************
 * Sign in - Step 1: Send phone number
 *************************************** */
export const signInWithPassword = async ({ phone }: SignInParams): Promise<LoginResponse> => {
  try {
    const params = { phone };

    const res = await axios.post(endpoints.auth.signIn, params);

    if (!res.data.success) {
      throw new Error(res.data.message || 'خطا در ارسال کد');
    }

    return res.data;
  } catch (error) {
    console.error('Error during phone verification:', error);
    throw error;
  }
};

/** **************************************
 * Verify Code - Step 2: Verify OTP
 *************************************** */
export const verifyCode = async ({ phone, code, password }: VerifyCodeParams): Promise<void> => {
  try {
    const params = { phone, code, password };

    const res = await axios.post(endpoints.auth.verifyCode, params);

    if (!res.data.success) {
      throw new Error(res.data.message || 'کد وارد شده صحیح نمی‌باشد');
    }

    const { token, refreshToken } = res.data.result;

    if (!token || !refreshToken) {
      throw new Error('Access token not found in response');
    }

    setSession(token);
  } catch (error) {
    console.error('Error during code verification:', error);
    throw error;
  }
};

/** **************************************
 * Sign up
 *************************************** */
export const signUp = async ({
  email,
  password,
  firstName,
  lastName,
}: SignUpParams): Promise<void> => {
  const params = {
    email,
    password,
    firstName,
    lastName,
  };

  try {
    const res = await axios.post(endpoints.auth.signUp, params);

    const { accessToken } = res.data;

    if (!accessToken) {
      throw new Error('Access token not found in response');
    }

    sessionStorage.setItem(JWT_STORAGE_KEY, accessToken);
  } catch (error) {
    console.error('Error during sign up:', error);
    throw error;
  }
};

/** **************************************
 * Sign out
 *************************************** */
export const signOut = async (): Promise<void> => {
  try {
    await setSession(null);
  } catch (error) {
    console.error('Error during sign out:', error);
    throw error;
  }
};
