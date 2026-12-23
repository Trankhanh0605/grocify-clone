import { useAuth, useUser } from '@clerk/expo'
import { UserButton } from '@clerk/expo-native-components'
import { Link } from 'expo-router'
import { useState } from 'react'
import { Button, StyleSheet, Text, View } from 'react-native'

export default function HomeScreen() {
  const { user } = useUser()
  const { signOut } = useAuth()
  const [isSigningOut, setIsSigningOut] = useState(false)

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true)
      await signOut()
      // (home)/_layout.tsx observes `isSignedIn` and redirects to /(auth)/sign-in
    } catch (err) {
      console.error('Sign-out error:', JSON.stringify(err, null, 2))
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to Grocify</Text>
      <Text style={styles.subtitle}>
        Signed in as {user?.emailAddresses[0]?.emailAddress}
      </Text>

      <Button
        title={isSigningOut ? 'Signing out...' : 'Sign out'}
        onPress={handleSignOut}
        disabled={isSigningOut}
      />

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <UserButton />
      </View>

      <Link href="/about" style={styles.link}>
        About
      </Link>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 16,
    color: '#555',
    marginBottom: 8,
  },
  link: {
    color: '#0066cc',
    fontWeight: '600',
    marginTop: 8,
  },
})