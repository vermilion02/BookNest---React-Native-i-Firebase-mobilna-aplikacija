import axios from "axios";
import { useRouter } from "expo-router";
import { sha256 } from "js-sha256";
import React, { useState } from "react";
import { Alert, Image, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const register = () => {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const DATABASE_URL = "https://book-tracker-backend-default-rtdb.firebaseio.com";

    const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    try {
      
      const response = await axios.get(`${DATABASE_URL}/users.json`);
      const users = response.data;

      const userExists =
        users &&
        Object.values(users).some((user: any) => user.email === email);

      if (userExists) {
        Alert.alert("Error", "User with this email already exists");
        return;
      }
      const hashedPassword = sha256(password);
      await axios.post(`${DATABASE_URL}/users.json`, {
        name,
        email,
        password: hashedPassword,
      });

      Alert.alert("Success", "Account created successfully!");
      router.replace("/(auth)/login"); 
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    }
  };
  return (
    <SafeAreaView className="flex-1 bg-cream-800 px-6 justify-center">

      <Image
        source={require("../../assets/images/owl.png")}
        className="w-40 h-40 self-center mb-6"
      />

   
      <Text className="text-3xl text-eggplant-500 font-bold text-center mb-8">
        Create Your Account
      </Text>

    
      <TextInput
        className="bg-white p-4 rounded-xl mb-4 text-lg"
        placeholder="Full Name"
        value={name}
        onChangeText={setName}
      />

      
      <TextInput
        className="bg-white p-4 rounded-xl mb-4 text-lg"
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

     
      <TextInput
        className="bg-white p-4 rounded-xl mb-4 text-lg"
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

 
      <TextInput
        className="bg-white p-4 rounded-xl mb-6 text-lg"
        placeholder="Confirm Password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
      />

     
      <TouchableOpacity className="bg-eggplant-500 p-4 rounded-xl items-center shadow-lg" onPress={handleRegister}>
        <Text className="text-white text-lg font-semibold">Register</Text>
      </TouchableOpacity>

    
      <View className="flex-row justify-center mt-4">
        <Text className="text-eggplant-700">Already have an account? </Text>
        <TouchableOpacity  onPress={() => router.push("/login")}>
          <Text className="text-eggplant-500 font-semibold">Login</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

export default register