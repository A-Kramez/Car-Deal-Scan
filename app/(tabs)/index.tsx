import { useEffect, useState, useLayoutEffect } from 'react'
import { View, Text, TextInput, Button, Alert, StyleSheet } from 'react-native'
import { useNavigation } from 'expo-router'

import { supabase } from '../../supabaseClient'
import Home from '../Home.js'

export default function App() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [user, setUser] = useState<any>(null) 

    const navigation = useNavigation()

    // Hides navigation bar 
    useLayoutEffect(() => {
        navigation.getParent()?.setOptions({
            tabBarStyle: {
                display: user ? 'flex' : 'none',
            },
        })
    }, [user])

    // Checks whether a user is already logged in
    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            setUser(data.user)
        })

        const { data: listener } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setUser(session?.user ?? null)
            }
        )

        return () => {
            listener.subscription.unsubscribe()
        }
    }, [])


    // Creates a new user account using Supabase authentication
    const signUp = async () => {
        const { error } = await supabase.auth.signUp({
            email,
            password,
        })

        if (error) Alert.alert('Error', error.message)
        else Alert.alert('Success', 'Check your email!')
    }

    const signIn = async () => {
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (error) Alert.alert('Error', 'incorrect email or password')
    }

    // Sends a password reset email to the user
    const resetPassword = async () => {

        if (!email) {
            Alert.alert('Reset Password', 'Please enter your email first')
            return
        }

        const { error } = await supabase.auth.resetPasswordForEmail(email)

        if (error) {
            Alert.alert('Error', error.message)
        } else {
            Alert.alert(
                'Password Reset',
                'If an account exists for this email, a reset link has been sent.'
            )
        }
    }

    const signOut = async () => {
        await supabase.auth.signOut()
    }

    // Redirects logged in users to the main home screen
    if (user) {
        return <Home user={user} signOut={signOut} />
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Car Deal Scanner</Text>

            <Text style={styles.label}>Email</Text>
            <TextInput
                value={email}
                onChangeText={setEmail}
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="#666"
                autoCapitalize="none"
                keyboardType="email-address"
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#666"
            />

            <View style={{ height: 15 }} />
            <Button title="Sign Up" onPress={signUp} />

            <View style={{ height: 10 }} />
            <Button title="Login" onPress={signIn} />

            <View style={{ height: 10 }} />
            <Button title="Forgot Password?" onPress={resetPassword} />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
        backgroundColor: '#000',
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        marginBottom: 30,
        textAlign: 'center',
        color: '#fff',
    },
    label: {
        marginBottom: 5,
        fontWeight: '600',
        color: '#fff',
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#444',
        padding: 12,
        marginBottom: 20,
        borderRadius: 8,
        color: '#000',
    },
    loggedInText: {
        marginBottom: 20,
        color: '#fff',
    },
})
