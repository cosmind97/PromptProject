import React, { useContext, useState, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  Image, KeyboardAvoidingView, Platform, ActivityIndicator, Alert, useColorScheme 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage'; // Pentru Remember Me
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import Colors from '../constants/Colors';

const REMEMBER_ME_KEY = '@tour_remember_email';

export default function LoginScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [rememberMe, setRememberMe] = useState(false); // Stare Remember Me
  
  const { login, register, isLoading } = useContext(AuthContext);

  // La încărcare, verificăm dacă există un email salvat
  useEffect(() => {
    const loadSavedEmail = async () => {
      try {
        const savedEmail = await AsyncStorage.getItem(REMEMBER_ME_KEY);
        if (savedEmail) {
          setEmail(savedEmail);
          setRememberMe(true);
        }
      } catch (e) { console.log('Failed to load email'); }
    };
    loadSavedEmail();
  }, []);

  const handleAuth = async () => {
    if (!email || !password || (isRegistering && !name)) {
      Alert.alert("Eroare", "Te rog completează toate câmpurile.");
      return;
    }

    // Salvare sau Ștergere Email pentru viitor
    if (rememberMe) {
      await AsyncStorage.setItem(REMEMBER_ME_KEY, email);
    } else {
      await AsyncStorage.removeItem(REMEMBER_ME_KEY);
    }

    try {
      if (isRegistering) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
    } catch (error) {
      let msg = error.message;
      if (msg.includes('auth/invalid-email')) msg = 'Adresa de email nu este validă.';
      if (msg.includes('auth/user-not-found') || msg.includes('auth/invalid-credential')) msg = 'Email sau parolă incorecte.';
      Alert.alert("Ups!", msg);
    }
  };

  // Componenta Checkbox Custom
  const Checkbox = () => (
    <TouchableOpacity 
      style={styles.checkboxContainer} 
      onPress={() => setRememberMe(!rememberMe)}
      activeOpacity={0.8}
    >
      <View style={[styles.checkbox, { borderColor: theme.textSecondary }, rememberMe && { backgroundColor: '#FF5733', borderColor: '#FF5733' }]}>
        {rememberMe && <Ionicons name="checkmark" size={14} color="#fff" />}
      </View>
      <Text style={[styles.checkboxText, { color: theme.textSecondary }]}>Ține-mă minte</Text>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <View style={styles.logoContainer}>
        <Image 
            source={{ uri: 'https://cdn-icons-png.flaticon.com/512/9322/9322127.png' }} 
            style={styles.logo} 
        />
        <Text style={[styles.title, { color: theme.text }]}>RomaniaTour</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          {isRegistering ? "Creează un cont nou" : "Bine ai revenit!"}
        </Text>
      </View>

      <View style={styles.formContainer}>
        
        {isRegistering && (
          <View style={styles.inputWrapper}>
              <Text style={[styles.label, { color: theme.text }]}>Nume Complet</Text>
              <TextInput 
                  style={[styles.input, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.border }]}
                  placeholder="ex: Ion Popescu"
                  placeholderTextColor={theme.textSecondary}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
              />
          </View>
        )}

        <View style={styles.inputWrapper}>
            <Text style={[styles.label, { color: theme.text }]}>Email</Text>
            <TextInput 
                style={[styles.input, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.border }]}
                placeholder="ex: alex@dev.com"
                placeholderTextColor={theme.textSecondary}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
            />
        </View>

        <View style={styles.inputWrapper}>
            <Text style={[styles.label, { color: theme.text }]}>Parolă</Text>
            <TextInput 
                style={[styles.input, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.border }]}
                placeholder="******"
                placeholderTextColor={theme.textSecondary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />
        </View>

        {/* Remember Me Checkbox */}
        {!isRegistering && <Checkbox />}

        <TouchableOpacity 
            style={styles.loginBtn} 
            onPress={handleAuth}
            disabled={isLoading}
        >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loginText}>
                {isRegistering ? "Înregistrează-te" : "Autentificare"}
              </Text>
            )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={{marginTop: 20, alignItems: 'center'}}
          onPress={() => setIsRegistering(!isRegistering)}
        >
            <Text style={{color: theme.textSecondary}}>
              {isRegistering ? "Ai deja cont? " : "Nu ai cont? "}
              <Text style={{color: '#FF5733', fontWeight: 'bold'}}>
                {isRegistering ? "Autentifică-te" : "Înregistrează-te"}
              </Text>
            </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center' },
  logoContainer: { alignItems: 'center', marginBottom: 30 },
  logo: { width: 80, height: 80, marginBottom: 10 },
  title: { fontSize: 24, fontWeight: 'bold' },
  subtitle: { fontSize: 14 },
  formContainer: { paddingHorizontal: 30 },
  inputWrapper: { marginBottom: 15 },
  label: { fontSize: 13, marginBottom: 5, fontWeight: '600' },
  input: { padding: 12, borderRadius: 8, borderWidth: 1 },
  loginBtn: { backgroundColor: '#FF5733', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10, shadowColor: "#FF5733", shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5 },
  loginText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  
  checkboxContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  checkbox: { width: 20, height: 20, borderRadius: 4, borderWidth: 2, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  checkboxText: { fontSize: 14 }
});