import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import axios from "axios";
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from "expo-router";
import { useSearchParams } from "expo-router/build/hooks";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type BookForm = {
  title: string;
  author: string;
  totalPages: string;
  readPages: string;
  status: string;
  genre: string;
  cover?: string | null;
};

const DATABASE_URL = "https://book-tracker-backend-default-rtdb.firebaseio.com";

const AddBook = () => {
  const searchParams = useSearchParams();
  const bookId = searchParams.get('id'); 

  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<BookForm>({
    title: "",
    author: "",
    totalPages: "",
    readPages: "",
    status: "Not Started",
    genre: "Fiction",
    cover: null,
  });

 
  useEffect(() => {
    const fetchBook = async () => {
      if (!bookId) return;
      setLoading(true);
      try {
        const userKey = await AsyncStorage.getItem("userKey");
        if (!userKey) return;

        const response = await axios.get(`${DATABASE_URL}/users/${userKey}/books/${bookId}.json`);
        if (response.data) {
          const data = response.data;
          setForm({
            title: data.title || "",
            author: data.author || "",
            totalPages: data.totalPages?.toString() || "",
            readPages: data.readPages?.toString() || "",
            status: data.status || "Not Started",
            genre: data.genre || "Fiction",
            cover: data.cover || null,
          });
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [bookId]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Sorry, we need camera roll permissions to make this work!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 1,
    });

    if (!result.canceled) {
      setForm(prev => ({ ...prev, cover: result.assets[0].uri }));
    }
  };

  const handleSaveBook = async () => {
    if (!form.title || !form.author || !form.totalPages) {
      Alert.alert("Error", "Please fill in all required fields!");
      return;
    }

    try {
      const userKey = await AsyncStorage.getItem("userKey");
      if (!userKey) {
        Alert.alert("Error", "User not logged in!");
        return;
      }

      if (bookId) {
        
        await axios.put(`${DATABASE_URL}/users/${userKey}/books/${bookId}.json`, {
          ...form,
          totalPages: Number(form.totalPages),
          readPages: Number(form.readPages || 0),
        });
        Alert.alert("Success", "Book updated successfully!");
      } else {
        
        await axios.post(`${DATABASE_URL}/users/${userKey}/books.json`, {
          ...form,
          totalPages: Number(form.totalPages),
          readPages: Number(form.readPages || 0),
        });
        Alert.alert("Success", "Book added successfully!");
      }

      
      router.back();
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Something went wrong!");
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-cream-800">
        <ActivityIndicator size="large" color="#6B21A8" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-cream-800 px-6 pt-6">
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text className="text-3xl text-eggplant-500 font-bold text-center mb-8">
          {bookId ? "Edit Book" : "Add a New Book"}
        </Text>

        <TextInput
          className="bg-white p-4 rounded-xl mb-4 text-lg"
          placeholder="Book Title"
          value={form.title}
          onChangeText={text => setForm(prev => ({ ...prev, title: text }))}
        />

        <TextInput
          className="bg-white p-4 rounded-xl mb-4 text-lg"
          placeholder="Author"
          value={form.author}
          onChangeText={text => setForm(prev => ({ ...prev, author: text }))}
        />

        <TextInput
          className="bg-white p-4 rounded-xl mb-4 text-lg"
          placeholder="Total Pages"
          value={form.totalPages}
          onChangeText={text => setForm(prev => ({ ...prev, totalPages: text }))}
          keyboardType="numeric"
        />

        <TextInput
          className="bg-white p-4 rounded-xl mb-4 text-lg"
          placeholder="Pages Read"
          value={form.readPages}
          onChangeText={text => setForm(prev => ({ ...prev, readPages: text }))}
          keyboardType="numeric"
        />

        <View className="bg-white rounded-xl mb-4">
          <Picker
            selectedValue={form.status}
            onValueChange={itemValue => setForm(prev => ({ ...prev, status: itemValue }))}
          >
            <Picker.Item label="Not Started" value="Not Started" />
            <Picker.Item label="In Progress" value="In Progress" />
            <Picker.Item label="Completed" value="Completed" />
          </Picker>
        </View>

        <View className="bg-white rounded-xl mb-4">
          <Picker
            selectedValue={form.genre}
            onValueChange={itemValue => setForm(prev => ({ ...prev, genre: itemValue }))}
          >
            <Picker.Item label="Fiction" value="Fiction" />
            <Picker.Item label="Non-Fiction" value="Non-Fiction" />
            <Picker.Item label="Fantasy" value="Fantasy" />
            <Picker.Item label="Classic" value="Classic" />
            <Picker.Item label="Science Fiction" value="Science Fiction" />
            <Picker.Item label="Mystery" value="Mystery" />
            <Picker.Item label="Romance" value="Romance" />
            <Picker.Item label="Thriller" value="Thriller" />
            <Picker.Item label="Biography" value="Biography" />
            <Picker.Item label="Self-Help" value="Self-Help" />
            <Picker.Item label="Other" value="Other" />
          </Picker>
        </View>

        <TouchableOpacity
          className="bg-eggplant-100 p-4 rounded-xl mb-6 items-center"
          onPress={pickImage}
        >
          {form.cover ? (
            <Image source={{ uri: form.cover }} className="w-32 h-48 rounded-xl" />
          ) : (
            <Text className="text-eggplant-500 font-semibold">Upload Cover Image</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-eggplant-500 p-4 rounded-xl items-center shadow-lg"
          onPress={handleSaveBook}
        >
          <Text className="text-white text-lg font-semibold">{bookId ? "Save Changes" : "Add Book"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AddBook;
