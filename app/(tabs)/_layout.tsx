import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useEffect, useState } from 'react'
import { supabase } from '../../supabaseClient'

export default function TabLayout() {

    const [user, setUser] = useState<any>(null) // Stores the currently logged in user

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => { // Checks whether a user is already logged in 
            setUser(data.user)
        })

        const { data: listener } = supabase.auth.onAuthStateChange( // Listens for login/logout changes 
            (_event, session) => {
                setUser(session?.user ?? null)
            }
        )

        return () => {
            listener.subscription.unsubscribe() // Removes the listener when the component unloads
        }
    }, [])


    //navigation bar
    return (
        <Tabs
            screenOptions={{
                headerShown: false,

                tabBarStyle: {
                    display: user ? 'flex' : 'none', // Hides the navigation bar when no user is logged in
                    backgroundColor: '#1f2933',
                    borderTopColor: '#333'
                },

                tabBarActiveTintColor: '#60a5fa',
                tabBarInactiveTintColor: '#888'
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="home" size={size} color={color} /> //homescreen icon
                    )
                }}
            />

            <Tabs.Screen
                name="AnalyzeDeal"
                options={{
                    title: 'Analyze',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="analytics" size={size} color={color} /> //analysedeal icon
                    )
                }}
            />

            <Tabs.Screen
                name="SavedDeals"
                options={{
                    title: 'Saved',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="bookmark" size={size} color={color} /> // saveddeals icon
                    )
                }}
            />

            <Tabs.Screen
                name="About"
                options={{
                    title: 'About',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="information-circle" size={size} color={color} /> //about screen icons
                    )
                }}
            />
        </Tabs>
    )
}