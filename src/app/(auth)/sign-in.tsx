import { useSignIn } from '@clerk/expo'
import { Link, useRouter } from 'expo-router'
import { useState } from 'react'
import { Button, StyleSheet, Text, TextInput, View } from 'react-native'

export default function Page() {
  const { signIn, fetchStatus } = useSignIn()
  const router = useRouter()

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

  const finalizeSignIn = async () => {
    const { error } = await signIn.finalize({
      navigate: ({ session }) => {
        // Handle session tasks if needed
        // See https://clerk.com/docs/guides/development/custom-flows/authentication/session-tasks
        if (session?.currentTask) {
          console.log(session.currentTask)
          return
        }
        router.replace('/')
      },
    })

    if (error) {
      reportError('Sign-in finalize error:', error)
    }
  }

  const handleSignIn = async () => {
    setErrorMessage(null)

    const { error } = await signIn.password({
      emailAddress: emailAddress.trim(),
      password,
    })

    if (error) {
      reportError('Sign-in password error:', error)
      return
    }

    if (signIn.status === 'complete') {
      await finalizeSignIn()
    } else if (signIn.status === 'needs_second_factor') {
      // MFA is enabled → see MFA custom flow
      console.log('MFA required')
      setErrorMessage('Multi-factor authentication is required for this account.')
    } else if (signIn.status === 'needs_client_trust') {
      // Device Trust → send email code
      const emailCodeFactor = signIn.supportedSecondFactors?.find(
        (factor) => factor.strategy === 'email_code'
      )

      if (emailCodeFactor) {
        const { error: sendError } = await signIn.mfa.sendEmailCode()
        if (sendError) {
          reportError('Send MFA email code error:', sendError)
          return
        }
        setIsVerifying(true)
      } else {
        setErrorMessage(
          'Email verification is not available for this sign-in attempt.'
        )
      }
    } else {
      console.error('Sign-in attempt not complete:', signIn)
      setErrorMessage(`Sign-in attempt not complete (${signIn.status}).`)
    }
  }

  const handleVerify = async () => {
    setErrorMessage(null)

    const { error } = await signIn.mfa.verifyEmailCode({ code: code.trim() })
    if (error) {
      reportError('Verify MFA email code error:', error)
      return
    }

    if (signIn.status === 'complete') {
      await finalizeSignIn()
    } else {
      console.error('Sign-in attempt not complete:', signIn)
      setErrorMessage(`Sign-in attempt not complete (${signIn.status}).`)
    }
  }

  const handleResendCode = async () => {
    setErrorMessage(null)

    const { error } = await signIn.mfa.sendEmailCode()
    if (error) {
      reportError('Resend MFA email code error:', error)
    }
  }

  // Device Trust / verification step
  if (isVerifying || signIn.status === 'needs_client_trust') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Verify your account</Text>
        <TextInput
          style={styles.input}
          value={code}
          placeholder="Enter verification code"
          onChangeText={setCode}
          keyboardType="numeric"
        />
        {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
        <Button
          title="Verify"
          onPress={handleVerify}
          disabled={isFetching}
        />
        <Button
          title="I need a new code"
          onPress={handleResendCode}
          disabled={isFetching}
        />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign in</Text>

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

      <Button
        title="Sign in"
        onPress={handleSignIn}
        disabled={isFetching}
      />

      <View style={styles.footer}>
        <Text>Don't have an account? </Text>
        <Link href="/(auth)/sign-up">
          <Text style={styles.link}>Sign up</Text>
        </Link>
      </View>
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
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  link: {
    color: '#0066cc',
    fontWeight: '600',
  },
})