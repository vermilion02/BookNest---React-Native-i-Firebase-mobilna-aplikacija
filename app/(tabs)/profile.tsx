import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const DATABASE_URL = "https://book-tracker-backend-default-rtdb.firebaseio.com";

export default function Profile() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string }>({
    name: "",
    email: "",
  });
  const [loading, setLoading] = useState(true);

  
  useEffect(() => {
    const fetchUser = async () => {
      const userKey = await AsyncStorage.getItem("userKey");
      if (!userKey) return;

      try {
        const response = await axios.get(`${DATABASE_URL}/users/${userKey}.json`);
        setUser({
          name: response.data.name || "",
          email: response.data.email || "",
        });
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const saveChanges = async () => {
    const userKey = await AsyncStorage.getItem("userKey");
    if (!userKey) return;

    try {
      await axios.patch(`${DATABASE_URL}/users/${userKey}.json`, user);
      Alert.alert("Success", "Your profile has been updated.");
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Something went wrong while updating profile.");
    }
  };

  const deleteProfile = async () => {
    const userKey = await AsyncStorage.getItem("userKey");
    if (!userKey) return;

    Alert.alert(
      "Delete Profile",
      "Are you sure you want to delete your profile? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await axios.delete(`${DATABASE_URL}/users/${userKey}.json`);
              await AsyncStorage.removeItem("userKey");
              router.replace("/login"); 
            } catch (error) {
              console.log(error);
            }
          },
        },
      ]
    );
  };

  const logout = async () => {
    await AsyncStorage.removeItem("userKey");
    router.replace("/login");
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-cream-800">
        <Text className="text-eggplant-500">Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-cream-800 p-4">
      <Text className="text-3xl text-eggplant-500 font-bold mb-6">Profile</Text>

      <View className="mb-4">
        <Text className="text-eggplant-700 mb-1">Name</Text>
        <TextInput
          className="bg-white p-3 rounded-xl"
          value={user.name}
          onChangeText={(text) => setUser({ ...user, name: text })}
        />
      </View>

      <View className="mb-4">
        <Text className="text-eggplant-700 mb-1">Email</Text>
        <TextInput
          className="bg-white p-3 rounded-xl"
          value={user.email}
          onChangeText={(text) => setUser({ ...user, email: text })}
        />
      </View>

      <TouchableOpacity
        className="bg-eggplant-500 p-4 rounded-xl mb-4 items-center"
        onPress={saveChanges}
      >
        <Text className="text-white font-bold">Save Changes</Text>
      </TouchableOpacity>

      <TouchableOpacity
        className="bg-red-500 p-4 rounded-xl mb-4 items-center"
        onPress={deleteProfile}
      >
        <Text className="text-white font-bold">Delete Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity
        className="bg-buff-500 p-4 rounded-xl items-center"
        onPress={logout}
      >
        <Text className="text-white font-bold">Logout</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
