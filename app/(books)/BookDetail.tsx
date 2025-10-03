import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useRouter } from 'expo-router';
import { useSearchParams } from 'expo-router/build/hooks';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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

const BookDetail = () => {
  const searchParams = useSearchParams();
  const id = searchParams.get('id'); 
  const router = useRouter();

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBook = async () => {
      if (!id) return;
      try {
        const userKey = await AsyncStorage.getItem("userKey");
        if (!userKey) return;

        const response = await axios.get(`${DATABASE_URL}/users/${userKey}/books/${id}.json`);
        if (response.data) setBook({ id, ...response.data });
        else setBook(null);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  const handleDelete = async () => {
    if (!id) return;

    try {
      const userKey = await AsyncStorage.getItem("userKey");
      if (!userKey) return;

      await axios.delete(`${DATABASE_URL}/users/${userKey}/books/${id}.json`);
      Alert.alert("Deleted", "Book deleted successfully!");
      router.back();
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Failed to delete book");
    }
  };

  const handleEdit = () => {
    if (!book) return;
    router.push({
      pathname: "/(books)/addBook",
      params: { id: book.id },
    });
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-cream-800">
        <ActivityIndicator size="large" color="#6B21A8" />
      </SafeAreaView>
    );
  }

  if (!book) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-cream-800">
        <Text className="text-eggplant-700 text-lg">Book not found</Text>
      </SafeAreaView>
    );
  }

  const progress = Math.min((book.readPages / book.totalPages) * 100, 100);

  return (
    <SafeAreaView className="flex-1 bg-cream-800 p-4">
      <ScrollView showsVerticalScrollIndicator={false}>
        {book.cover ? (
          <Image source={{ uri: book.cover }} className="w-40 h-60 rounded-xl self-center mb-6" />
        ) : (
          <Image source={require('../../assets/images/default-cover.png')} className="w-40 h-60 rounded-xl self-center mb-6" />
        )}

        <Text className="text-2xl font-bold text-eggplant-500 mb-2">{book.title}</Text>
        <Text className="text-lg text-eggplant-700 mb-2">by {book.author}</Text>
        <Text className="text-md text-eggplant-600 mb-1">Genre: {book.genre}</Text>
        <Text className="text-md text-eggplant-600 mb-1">Status: {book.status}</Text>
        <Text className="text-md text-eggplant-600 mb-4">
          Pages: {book.readPages} / {book.totalPages}
        </Text>

        <View className="h-3 w-full bg-gray-300 rounded-full overflow-hidden mb-4">
          <View className="h-full bg-purple-500" style={{ width: `${progress}%` }} />
        </View>

        <View className="flex-row justify-around mt-6">
          <TouchableOpacity
            className="bg-eggplant-500 px-6 py-3 rounded-xl shadow-md"
            onPress={handleEdit}
          >
            <Text className="text-white font-semibold text-lg">Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="bg-red-500 px-6 py-3 rounded-xl shadow-md"
            onPress={handleDelete}
          >
            <Text className="text-white font-semibold text-lg">Delete</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default BookDetail;
