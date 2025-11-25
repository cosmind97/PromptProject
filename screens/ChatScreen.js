import React, { useState, useRef, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, FlatList, 
  StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, 
  Keyboard, useColorScheme 
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'; 
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';
import rawData from '../locatii.json';

const GEMINI_API_KEY = "AIzaSyAF8c30V95EcH09nLQtOMZH_CD_3810Ck8"; 

export default function ChatScreen({ navigation }) {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const flatListRef = useRef(null);
  const insets = useSafeAreaInsets(); // Folosim insets pentru padding corect jos

  const [messages, setMessages] = useState([
    { id: '1', text: 'Salut! 👋 Sunt ghidul tău virtual. Întreabă-mă orice despre locațiile din aplicație!', sender: 'ai' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 200);
  }, [messages]);

  const sendMessage = async () => {
    if (inputText.trim() === '') return;
    const userMsg = { id: Date.now().toString(), text: inputText, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);
    Keyboard.dismiss();

    try {
      const contextData = JSON.stringify(rawData.map(l => ({ 
        nume: l.name, tip: l.category || 'locație', descriere: l.short_description, rating: l.rating 
      })));
      const prompt = `Asistent turistic "RomaniaTour". Context JSON: ${contextData}. Întrebare user: "${userMsg.text}". Răspunde scurt, emoji, doar din context.`;
      
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const data = await response.json();
      let aiResponseText = "Eroare conexiune.";
      if (data.candidates && data.candidates[0].content) aiResponseText = data.candidates[0].content.parts[0].text;
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), text: aiResponseText, sender: 'ai' }]);
    } catch (error) {
      setMessages(prev => [...prev, { id: Date.now().toString(), text: "⚠️ Eroare AI.", sender: 'ai' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessage = ({ item }) => {
    const isUser = item.sender === 'user';
    return (
      <View style={[styles.messageBubble, isUser ? styles.userBubble : { backgroundColor: theme.inputBackground }, { alignSelf: isUser ? 'flex-end' : 'flex-start' }]}>
        <Text style={[styles.messageText, isUser ? styles.userText : { color: theme.text }]}>{item.text}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: theme.border, backgroundColor: theme.card }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color={theme.tint} />
        </TouchableOpacity>
        <View>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Asistent AI 🤖</Text>
          <Text style={{ fontSize: 12, color: theme.textSecondary }}>Online • Gemini 2.5</Text>
        </View>
      </View>

      {/* Configurația Standard de KeyboardAvoidingView */}
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 90} // 90px pentru a compensa Header-ul pe Android
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        <View style={[styles.inputContainer, { backgroundColor: theme.card, borderTopColor: theme.border, paddingBottom: Math.max(insets.bottom, 10) }]}>
          <TextInput
            style={[styles.input, { backgroundColor: theme.inputBackground, color: theme.text }]}
            placeholder="Scrie un mesaj..."
            placeholderTextColor={theme.textSecondary}
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
          <TouchableOpacity 
            style={[styles.sendBtn, { backgroundColor: inputText.trim() ? theme.tint : '#ccc' }]} 
            onPress={sendMessage}
            disabled={!inputText.trim() || isLoading}
          >
            {isLoading ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="send" size={20} color="#fff" />}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, elevation: 2 },
  backBtn: { marginRight: 16 },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  listContent: { padding: 16, paddingBottom: 20 },
  messageBubble: { maxWidth: '80%', padding: 12, borderRadius: 20, marginBottom: 10 },
  userBubble: { backgroundColor: '#FF5733', borderBottomRightRadius: 4 },
  userText: { color: '#fff' },
  messageText: { fontSize: 16, lineHeight: 22 },
  inputContainer: { flexDirection: 'row', padding: 10, alignItems: 'flex-end', borderTopWidth: 1 },
  input: { flex: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, marginRight: 10, maxHeight: 100, fontSize: 16 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginBottom: 4 }
});