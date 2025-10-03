import { AntDesign, Entypo, MaterialIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
const _layout = () => {
  return (
    <Tabs
        screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#443742', 
        tabBarInactiveTintColor: '#6f596c', 
        tabBarStyle: {
        backgroundColor: '#f3f6e6', 
        height: 70,
        borderTopWidth: 0,
        marginBottom: 2,  
        paddingBottom: 10,
        shadowColor: '#000', 
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 5, 
    },
    tabBarLabelStyle: {
      fontSize: 12,
      fontWeight: '600',
    },
  }}>
        <Tabs.Screen
        name="index"
        options={{
        title: 'Home',
        headerShown:false,
        tabBarIcon: ({ color, size }) => (
        <MaterialIcons name="home" color={color} size={size} />
        ),
  }}>

        </Tabs.Screen>
        
        <Tabs.Screen
        name="mybooks"
        options={{
          title: 'Books',
           headerShown:false,
          tabBarIcon: ({ color, size }) => (
            <Entypo name="book" color={color} size={size} />
          ),
        }}>
        </Tabs.Screen>

        <Tabs.Screen
        name="statistics"
        options={{
            title :'Statistics',
            headerShown:false,
            tabBarIcon :({color,size}) => (
            <AntDesign name='line-chart'  color={color} size={size}/>
            )
        }}>
        </Tabs.Screen>
        
        <Tabs.Screen
        name="profile"
        options={{title :'Profile',
            headerShown:false,
            tabBarIcon :({color,size}) => (
            <AntDesign name='user'  color={color} size={size}/>
            )
        }}>
        </Tabs.Screen>

    </Tabs>
  )
}

export default _layout