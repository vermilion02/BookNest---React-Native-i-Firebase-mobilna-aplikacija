import { Entypo } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Image, RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Book = {
  id: string;
  title: string;
  author: string;
  totalPages: number;
  readPages: number;
  status: string;
  genre: string;
  cover?: string;
};

const DATABASE_URL = "https://book-tracker-backend-default-rtdb.firebaseio.com";

export default function Index() {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchBooks = async () => {
    try {
      const userKey = await AsyncStorage.getItem("userKey");
      if (!userKey) return;

      const response = await axios.get(`${DATABASE_URL}/users/${userKey}/books.json`);
      const data = response.data || {};
      const booksArray: Book[] = Object.entries(data).map(([id, value]: [string, any]) => ({
        id,
        ...value,
      }));
      setBooks(booksArray);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBooks();
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-cream-800">
        <ActivityIndicator size="large" color="#6B21A8" />
      </SafeAreaView>
    );
  }

  const totalBooksRead = books.filter((b) => b.status === "Completed").length;
  const currentlyReading = books.filter((b) => b.status === "In Progress");

  return (
    <SafeAreaView className="flex-1 bg-cream-800 p-4">
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View className="mb-6">
          <Text className="text-3xl text-eggplant-500 font-bold">Welcome back!</Text>
          <Text className="text-lg text-eggplant-700 mt-1">
            Here's your reading progress today
          </Text>
        </View>

        <View className="space-y-4 mb-4">
          <View className="bg-eggplant-500 rounded-xl p-4 flex-row justify-between items-center mb-2">
            <Text className="text-white font-bold">Total books read</Text>
            <Text className="text-white font-bold text-xl">{totalBooksRead}</Text>
          </View>

          <View className="bg-buff-500 rounded-xl p-4 flex-row justify-between items-center">
            <Text className="text-white font-bold">Currently reading</Text>
            <Text className="text-white font-bold text-xl">{currentlyReading.length}</Text>
          </View>
        </View>

        <View className="flex-row justify-between mb-4">
          <TouchableOpacity
            className="bg-eggplant-500 rounded-xl p-6 items-center justify-center shadow-lg ml-2"
            style={{ minWidth: 140 }}
            onPress={() => router.push("/(books)/addBook")}
          >
            <Entypo name="plus" size={32} color="white" />
            <Text className="text-white text-lg font-semibold mt-2" numberOfLines={1}>
              Add Book
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="bg-buff-500 rounded-xl p-6 items-center justify-center shadow-lg mr-2"
            style={{ minWidth: 140 }}
          onPress={() => router.push("/mybooks")}>
            <Entypo name="book" size={32} color="white" />
            <Text className="text-white text-lg font-semibold mt-2" numberOfLines={1}>
              My Books
            </Text>
          </TouchableOpacity>
        </View>

        <View className="mb-4">
          <Text className="text-lg text-eggplant-500 font-semibold mb-2">
            Currently Reading
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="space-x-4">
            {currentlyReading.length === 0 ? (
              <Text className="text-eggplant-600 italic">
                You are not reading any books right now.
              </Text>
            ) : (
              currentlyReading.map((book) => (
                <View
                  key={book.id}
                  className="w-32 h-48 bg-eggplant-200 rounded-xl items-center justify-center p-2"
                >
                  {book.cover ? (
                    <Image source={{ uri: book.cover }} className="w-full h-32 rounded-xl mb-2" />
                  ) : (
                    <View className="w-full h-32 bg-purple-300 rounded-xl mb-2 items-center justify-center">
                      <Text className="text-eggplant-500 font-bold text-center">{book.title}</Text>
                    </View>
                  )}
                  <Text className="text-white font-semibold text-center text-sm">{book.title}</Text>
                  <Text className="text-white text-xs text-center">{book.author}</Text>

                  <View className="h-2 w-full bg-gray-300 rounded-full mt-2">
                    <View
                      className="h-full bg-purple-500 rounded-full"
                      style={{ width: `${Math.min((book.readPages / book.totalPages) * 100, 100)}%` }}
                    />
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
