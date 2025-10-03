import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import { sha256 } from "js-sha256";
import React, { useState } from "react";
import { Alert, Image, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
const login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const handleLogin = async () => {
    try {
      const DATABASE_URL = "https://book-tracker-backend-default-rtdb.firebaseio.com"; 
      const response = await axios.get(`${DATABASE_URL}/users.json`);
    
      const users = response.data;
      const hashedPassword = sha256(password);
      const userKey = Object.keys(users).find(
  key => users[key].email === email && users[key].password === hashedPassword
);

      if (userKey) {
        await AsyncStorage.setItem("userKey", userKey);
        router.replace("/(tabs)");
        
      } else {
        Alert.alert("Error", "Invalid email or password");
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Something went wrong. Try again.");
    }
  };

  return (
     <SafeAreaView className="flex-1 bg-cream-800 px-6 justify-center">
      
  
      <Image
        source={require('../../assets/images/owl.png')}
        className="w-40 h-40 self-center mb-6"
      />

      <Text className="text-3xl text-eggplant-500 font-bold text-center mb-8">
            Login to Your Account
      </Text>


      <TextInput
        className="bg-white p-4 rounded-xl mb-4 text-lg"
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />


      <TextInput
        className="bg-white p-4 rounded-xl mb-6 text-lg"
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />


      <TouchableOpacity className="bg-eggplant-500 p-4 rounded-xl items-center shadow-lg" onPress={handleLogin}>
        <Text className="text-white text-lg font-semibold">Login</Text>
      </TouchableOpacity>

   
      <View className="flex-row justify-center mt-4">
        <Text className="text-eggplant-700">Don't have an account? </Text>
        <TouchableOpacity onPress={() => router.push("/register")}>
          <Text className="text-eggplant-500 font-semibold">Register</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

export default login