// ============================================
// Sahulat 911 - Auth Navigator
// Stack: Welcome → Login → Register → VerifyAccount → EnterOTP → AccountCreated
// ============================================

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/forgotPassword/ForgotPasswordScreen';
import VerifyOTPScreen from '../screens/auth/forgotPassword/VerifyOTPScreen';
import ResetPasswordScreen from '../screens/auth/forgotPassword/ResetPasswordScreen';
import SuccessScreen from '../screens/auth/forgotPassword/SuccessScreen';
import TermsOfServiceScreen from '../screens/profile/TermsOfServiceScreen';
import PrivacyPolicyScreen from '../screens/profile/PrivacyPolicyScreen';
import VerifyAccountScreen from '../screens/auth/VerifyAccountScreen';
import EnterOTPScreen from '../screens/auth/EnterOTPScreen';
import AccountCreatedScreen from '../screens/auth/AccountCreatedScreen';

import { useTheme } from '../context/ThemeContext';

const Stack = createNativeStackNavigator();

const AuthNavigator = () => {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="VerifyOTP" component={VerifyOTPScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
      <Stack.Screen name="SuccessScreen" component={SuccessScreen} />
      <Stack.Screen name="VerifyAccount" component={VerifyAccountScreen} />
      <Stack.Screen name="EnterOTP" component={EnterOTPScreen} />
      <Stack.Screen name="AccountCreated" component={AccountCreatedScreen} options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="TermsOfService" component={TermsOfServiceScreen} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
    </Stack.Navigator>
  );
};

export default AuthNavigator;
