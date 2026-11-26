import { useAuth, useSignUp } from '@clerk/expo'
import { useState } from 'react'
import { Button, StyleSheet, Text, TextInput, View } from 'react-native'

export default function Page() {
  const { isLoaded, isSignedIn } = useAuth()
  const { signUp, fetchStatus } = useSignUp()

  const [emailAddress, setEmailAddress] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const isFetching = fetchStatus === 'fetching'

  const reportError = (
    label: string,
    error: { message: string; longMessage?: string }
  ) => {
    console.error(label, JSON.stringify(error, null, 2))
    setErrorMessage(error.longMessage ?? error.message)
  }

  const handleSignUp = async () => {
    setErrorMessage(null)

    const { error } = await signUp.password({
      emailAddress: emailAddress.trim(),
      password,
    })
    if (error) {
      reportError('Sign-up password error:', error)
      return
    }

    if (signUp.status === 'complete') {
      const { error: finalizeError } = await signUp.finalize()
      if (finalizeError) {
        reportError('Sign-up finalize error:', finalizeError)
      }
      return
    }

    const { error: sendError } = await signUp.verifications.sendEmailCode()
    if (sendError) {
      reportError('Send email code error:', sendError)
      return
    }

    setIsVerifying(true)
  }

  const handleVerify = async () => {
    setErrorMessage(null)

    const { error } = await signUp.verifications.verifyEmailCode({
      code: code.trim(),
    })
    if (error) {
      reportError('Verify email code error:', error)
      return
    }

    if (signUp.status === 'complete') {
      const { error: finalizeError } = await signUp.finalize()
      if (finalizeError) {
        reportError('Sign-up finalize error:', finalizeError)
      }
      return
    }

    console.error(
      'Sign-up incomplete after verification:',
      signUp.status,
      signUp.missingFields
    )
    const missing = signUp.missingFields?.length
      ? `: missing ${signUp.missingFields.join(', ')}`
      : ''
    setErrorMessage(`Sign-up is not complete (${signUp.status}${missing}).`)
  }

  const handleResendCode = async () => {
    setErrorMessage(null)

    const { error } = await signUp.verifications.sendEmailCode()
    if (error) {
      reportError('Resend email code error:', error)
    }
  }

  if (!isLoaded) {
    return null
  }

  if (isSignedIn) {
    return (
      <View style={styles.container}>
        <Text>You're signed in</Text>
      </View>
    )
  }

  if (isVerifying) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Verify your email</Text>
        <TextInput
          style={styles.input}
          value={code}
          placeholder="Enter your verification code"
          onChangeText={setCode}
          keyboardType="numeric"
        />
        {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
        <Button title="Verify" onPress={handleVerify} disabled={isFetching} />
        <Button
          title="Resend code"
          onPress={handleResendCode}
          disabled={isFetching}
        />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign up</Text>
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        value={emailAddress}
        placeholder="Enter email"
        onChangeText={setEmailAddress}
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        value={password}
        placeholder="Enter password"
        secureTextEntry={true}
        onChangeText={setPassword}
      />
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      <Button title="Sign up" onPress={handleSignUp} disabled={isFetching} />
      {/* Required for sign-up flows on Expo web if your application uses legacy bot sign-up protection.
      Clerk skips the browser CAPTCHA on iOS and Android.
      See https://clerk.com/docs/guides/secure/legacy-bot-protection */}
      <View nativeID="clerk-captcha" />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  error: {
    color: '#dc2626',
    fontSize: 14,
    textAlign: 'center',
  },
})