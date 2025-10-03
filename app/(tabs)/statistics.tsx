import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const DATABASE_URL = "https://book-tracker-backend-default-rtdb.firebaseio.com";

type Book = {
  id: string;
  title: string;
  author: string;
  totalPages: number;
  readPages: number;
  status: string;
  genre: string;
};

export default function Statistics() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchBooks = useCallback(async () => {
    try {
      const userKey = await AsyncStorage.getItem("userKey");
      if (!userKey) return;

      const response = await axios.get(
        `${DATABASE_URL}/users/${userKey}/books.json`
      );
      const data = response.data;

      if (data) {
        const booksArray = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        setBooks(booksArray as Book[]);
      } else {
        setBooks([]);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBooks();
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-cream-800 items-center justify-center">
        <ActivityIndicator size="large" color="#7B3F61" />
        <Text className="text-eggplant-700 mt-2">Loading statistics...</Text>
      </SafeAreaView>
    );
  }

  
  const totalBooks = books.length;
  const completed = books.filter((b) => b.status === "Completed").length;
  const inProgress = books.filter((b) => b.status === "In Progress").length;
  const pagesRead = books.reduce((acc, b) => acc + (b.readPages || 0), 0);

  
  const longestBook = books.reduce((prev, current) =>
    current.totalPages > (prev?.totalPages || 0) ? current : prev,
    {} as Book
  );

  
  const genreCount: Record<string, number> = {};
  books.forEach((b) => {
    if (b.genre) genreCount[b.genre] = (genreCount[b.genre] || 0) + 1;
  });
  const mostReadGenre =
    Object.entries(genreCount).sort((a, b) => b[1] - a[1])[0] || ["N/A", 0];

  
  const authorCount: Record<string, number> = {};
  books.forEach((b) => {
    if (b.author) authorCount[b.author] = (authorCount[b.author] || 0) + 1;
  });
  const favoriteAuthor =
    Object.entries(authorCount).sort((a, b) => b[1] - a[1])[0] || ["N/A", 0];

  return (
    <SafeAreaView className="flex-1 bg-cream-800 p-4">
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View className="mb-6">
          <Text className="text-3xl font-bold text-eggplant-500">
            Your Statistics
          </Text>
          <Text className="text-lg text-eggplant-700 mt-1">
            Track your reading journey 📊
          </Text>
        </View>

        
        <View className="space-y-4 mb-6">
          <View className="bg-eggplant-500 p-4 rounded-xl flex-row justify-between items-center shadow mb-0.5">
            <Text className="text-white text-lg font-semibold">Total Books</Text>
            <Text className="text-white text-xl font-bold">{totalBooks}</Text>
          </View>

          <View className="bg-buff-500 p-4 rounded-xl flex-row justify-between items-center shadow mb-0.5">
            <Text className="text-white text-lg font-semibold">Completed</Text>
            <Text className="text-white text-xl font-bold">{completed}</Text>
          </View>

          <View className="bg-eggplant-300 p-4 rounded-xl flex-row justify-between items-center shadow mb-0.5">
            <Text className="text-white text-lg font-semibold">In Progress</Text>
            <Text className="text-white text-xl font-bold">{inProgress}</Text>
          </View>

          <View className="bg-eggplant-700 p-4 rounded-xl flex-row justify-between items-center shadow mb-0.5">
            <Text className="text-white text-lg font-semibold">Pages Read</Text>
            <Text className="text-white text-xl font-bold">{pagesRead}</Text>
          </View>
        </View>

        
        <View className="space-y-4">
          <Text className="text-xl font-bold text-eggplant-500 mb-2">
            Fun Facts 🤩
          </Text>

          <View className="bg-cream-600 p-4 rounded-xl shadow-sm border border-eggplant-200 mb-0.5">
            <Text className="text-eggplant-500 text-lg font-semibold">Longest Book</Text>
            <Text className="text-eggplant-700 mt-1">
              "{longestBook?.title || "N/A"}" – {longestBook?.totalPages || 0} pages
            </Text>
          </View>

          <View className="bg-cream-600 p-4 rounded-xl shadow-sm border border-eggplant-200 mb-0.5">
            <Text className="text-eggplant-500 text-lg font-semibold">Most Read Genre</Text>
            <Text className="text-eggplant-700 mt-1">
              {mostReadGenre[0]} ({mostReadGenre[1]} books)
            </Text>
          </View>

          <View className="bg-cream-600 p-4 rounded-xl shadow-sm border border-eggplant-200">
            <Text className="text-eggplant-500 text-lg font-semibold">Favorite Author</Text>
            <Text className="text-eggplant-700 mt-1">
              {favoriteAuthor[0]} ({favoriteAuthor[1]} books)
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
