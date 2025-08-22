import { z as zod } from 'zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import { useRouter } from 'src/routes/hooks';

import { Form, Field } from 'src/components/hook-form';

import { useAuthContext } from '../../hooks';
import { getErrorMessage } from '../../utils';
import { FormHead } from '../../components/form-head';
import { verifyCode, signInWithPassword } from '../../context/jwt';

import type { LoginResponse } from '../../context/jwt/action';

// ----------------------------------------------------------------------

export type SignInSchemaType = zod.infer<typeof SignInSchema>;
export type VerifyCodeSchemaType = zod.infer<typeof VerifyCodeSchema>;

export const SignInSchema = zod.object({
  phone: zod
    .string()
    .min(1, { message: 'موبایل الزامی است!' })
    .regex(/^09\d{9}$/, { message: 'شماره موبایل صحیح نمی‌باشد' }),
});

export const VerifyCodeSchema = zod.object({
  code: zod
    .string()
    .min(5, { message: 'کد تایید باید 5 رقمی باشد' })
    .max(6, { message: 'کد تایید باید حداکثر 6 رقمی باشد' }),
});

// ----------------------------------------------------------------------

type LoginStep = 'phone' | 'otp';

export function JwtSignInView() {
  const router = useRouter();
  const { checkUserSession } = useAuthContext();

  const [currentStep, setCurrentStep] = useState<LoginStep>('phone');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loginData, setLoginData] = useState<LoginResponse | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Phone form
  const phoneDefaultValues: SignInSchemaType = {
    phone: '',
  };

  const phoneMethods = useForm<SignInSchemaType>({
    resolver: zodResolver(SignInSchema),
    defaultValues: phoneDefaultValues,
  });

  // OTP form
  const otpDefaultValues: VerifyCodeSchemaType = {
    code: '',
  };

  const otpMethods = useForm<VerifyCodeSchemaType>({
    resolver: zodResolver(VerifyCodeSchema),
    defaultValues: otpDefaultValues,
  });

  // const onPhoneSubmit = phoneMethods.handleSubmit(async (data) => {
  //   try {
  //     setErrorMessage(null);
  //     setIsTransitioning(true);

  //     const response = await signInWithPassword({ phone: data.phone });

  //     setLoginData(response);

  //     // Add a small delay to prevent ref issues during transition
  //     setTimeout(() => {
  //       setCurrentStep('otp');
  //       setIsTransitioning(false);
  //       // Reset OTP form when transitioning
  //       otpMethods.reset();
  //     }, 100);
  //   } catch (error) {
  //     console.error(error);
  //     const feedbackMessage = getErrorMessage(error);
  //     setErrorMessage(feedbackMessage);
  //     setIsTransitioning(false);
  //   }
  // });
  const onPhoneSubmit = phoneMethods.handleSubmit(async (data) => {
    try {
      setErrorMessage(null);
      setIsTransitioning(true);
  
      const response = await signInWithPassword({ phone: data.phone });
      setLoginData(response);
  
      // Remove setTimeout - handle transition synchronously
      setCurrentStep('otp');
      setIsTransitioning(false);
      otpMethods.reset(); // Reset OTP form after state update
    } catch (error) {
      console.error(error);
      setErrorMessage(getErrorMessage(error));
      setIsTransitioning(false);
    }
  });

  const onOtpSubmit = otpMethods.handleSubmit(async (data) => {
    try {
      setErrorMessage(null);
      if (!loginData?.result?.phone) {
        throw new Error('اطلاعات لاگین موجود نیست');
      }

      await verifyCode({
        phone: loginData.result.phone,
        code: data.code,
        password: 'Sq34#hU-n', // You might want to make this configurable
      });

      await checkUserSession?.();
      router.refresh();
    } catch (error) {
      console.error(error);
      const feedbackMessage = getErrorMessage(error);
      setErrorMessage(feedbackMessage);
    }
  });

  const handleBackToPhone = () => {
    setErrorMessage(null);
    setLoginData(null);
    setCurrentStep('phone');
    // Reset both forms when going back
    otpMethods.reset();
    phoneMethods.reset();
  };

  const renderPhoneForm = () => (
    <Box sx={{ gap: 3, display: 'flex', flexDirection: 'column' }}>
      <Field.Text
        name="phone"
        label="موبایل"
        placeholder="لطفا موبایل خود را وارد کنید"
        slotProps={{ inputLabel: { shrink: true } }}
      />

      <LoadingButton
        fullWidth
        color="inherit"
        size="large"
        type="submit"
        variant="contained"
        loading={phoneMethods.formState.isSubmitting || isTransitioning}
        loadingIndicator="ارسال کد..."
      >
        ارسال کد تایید
      </LoadingButton>
    </Box>
  );

  const renderOtpForm = () => (
    <Box sx={{ gap: 3, display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ textAlign: 'center', mb: 2 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
          کد تایید به شماره {loginData?.result?.phone} ارسال شد
        </Typography>
        <Typography
          variant="caption"
          sx={{ color: 'primary.main', cursor: 'pointer' }}
          onClick={handleBackToPhone}
        >
          تغییر شماره موبایل
        </Typography>
      </Box>
      <Field.Code name="code" />
      <Box sx={{ display: 'flex', gap: 2 }}>
        <LoadingButton
          fullWidth
          color="inherit"
          size="large"
          type="submit"
          variant="contained"
          loading={otpMethods.formState.isSubmitting}
          loadingIndicator="تایید..."
        >
          تایید و ورود
        </LoadingButton>
      </Box>
    </Box>
  );

  // Don't render forms during transition to prevent ref issues
  if (isTransitioning) {
    return (
      <>
        <FormHead title="ارسال کد تایید..." sx={{ textAlign: { xs: 'center', md: 'left' } }} />
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
          <LoadingButton loading variant="contained">
            در حال ارسال...
          </LoadingButton>
        </Box>
      </>
    );
  }

  return (
    <>
      <FormHead
        title={currentStep === 'phone' ? 'ورود به حساب کاربری' : 'تایید شماره موبایل'}
        sx={{ textAlign: { xs: 'center', md: 'left' } }}
      />

      {!!errorMessage && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errorMessage}
        </Alert>
      )}

      {currentStep === 'phone' ? (
        <Form key="phone-form" methods={phoneMethods} onSubmit={onPhoneSubmit}>
          {renderPhoneForm()}
        </Form>
      ) : (
        <Form key="otp-form" methods={otpMethods} onSubmit={onOtpSubmit}>
          {renderOtpForm()}
        </Form>
      )}
    </>
  );
}
