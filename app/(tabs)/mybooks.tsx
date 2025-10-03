import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import axios from "axios";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Image, Text, TouchableOpacity, View } from "react-native";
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

export default function MyBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("All");
  const router = useRouter();

  const filteredBooks = books.filter(book => 
  filterStatus === "All" ? true : book.status === filterStatus
  );


  useFocusEffect(
  useCallback(() => {
    const fetchBooks = async () => {
      try {
        const userKey = await AsyncStorage.getItem("userKey"); 
        if (!userKey) {
          console.log("No userKey found");
          return;
        }

        const response = await axios.get(`${DATABASE_URL}/users/${userKey}/books.json`); 
        const data = response.data;

        if (data) {
          const booksArray = Object.keys(data).map((key) => ({
            id: key,
            ...data[key],
          }));
          setBooks(booksArray); 
        } else {
          setBooks([]); 
        }

        setLoading(false);
      } catch (error) {
        console.log(error); 
        setLoading(false); 
      }
    };

    fetchBooks();
  }, [])
);

 const renderBook = ({ item }: { item: Book }) => {
  const progress = Math.min((item.readPages / item.totalPages) * 100, 100);

  return (
    <TouchableOpacity
     onPress={() => router.push(`/BookDetail?id=${item.id}`)}
    >
      <View className="bg-white rounded-xl p-4 mb-4 shadow-md flex-row items-center">
        {item.cover ? (
          <Image source={{ uri: item.cover }} className="w-16 h-24 rounded-xl mr-4" />
        ) : (
          <Image
            source={require('../../assets/images/default-cover.png')}
            className="w-16 h-24 rounded-xl mr-4"
          />
        )}

        <View className="flex-1">
          <Text className="text-lg font-bold text-eggplant-500">{item.title}</Text>
          <Text className="text-sm text-eggplant-700 mb-1">by {item.author}</Text>
          <Text className="text-sm mb-1">Status: {item.status}</Text>

          <View className="h-2 w-full bg-gray-300 rounded-full overflow-hidden mb-1">
            <View className="h-full bg-purple-500" style={{ width: `${progress}%` }} />
          </View>
          <Text className="text-xs text-gray-600">{item.readPages} / {item.totalPages} pages read</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-cream-800">
        <ActivityIndicator size="large" color="#6B21A8" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-cream-800 px-4 pt-4">
      <Text className="text-3xl font-bold text-eggplant-500 text-center mb-6">My Books</Text>

      <View className="bg-white rounded-xl mb-4 p-2">
        <Picker
          selectedValue={filterStatus}
          onValueChange={(itemValue) => setFilterStatus(itemValue)}
        >
          <Picker.Item label="All" value="All" />
          <Picker.Item label="Not Started" value="Not Started" />
          <Picker.Item label="In Progress" value="In Progress" />
          <Picker.Item label="Completed" value="Completed" />
        </Picker>
      </View>

      {filteredBooks.length === 0 ? (
        <Text className="text-eggplant-700 text-center mt-6">No books added yet.</Text>
      ) : (
        <FlatList
          data={filteredBooks}
          keyExtractor={(item) => item.id}
          renderItem={renderBook}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </SafeAreaView>
  );
}