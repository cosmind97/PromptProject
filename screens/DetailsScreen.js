import React, { useState } from 'react';
import { 
  View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, 
  ActivityIndicator, Linking, Alert, useWindowDimensions, useColorScheme 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';

const GEMINI_API_KEY = "AIzaSyAF8c30V95EcH09nLQtOMZH_CD_3810Ck8"; 

export default function DetailsScreen({ route }) {
  const { locationData } = route.params;
  const { width } = useWindowDimensions();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  const [description, setDescription] = useState(locationData.short_description);
  const [loadingAI, setLoadingAI] = useState(false);
  const [vibeGenerated, setVibeGenerated] = useState(false);

  const runSimulation = async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const simulatedVibes = [
      "✨ Atmosferă de vis! Locul perfect unde tradiția întâlnește modernul într-un dans al aromelor.",
      "🔥 Energie pură și gusturi care te fac să revii. Un punct de reper pentru orice explorator urban.",
      "🌿 O oază de liniște în jungla de beton. Preparate gătite cu suflet și servire impecabilă."
    ];
    setDescription(simulatedVibes[Math.floor(Math.random() * simulatedVibes.length)]);
  };

  const handleReservation = () => {
    const message = `Salut! Vreau să fac o rezervare la ${locationData.name}.`;
    const url = `whatsapp://send?text=${encodeURIComponent(message)}`;
    Linking.openURL(url).catch(() => Alert.alert('Eroare', 'WhatsApp nu este instalat.'));
  };

  const generateVibeDescription = async () => {
    setLoadingAI(true);
    try {
      if (!GEMINI_API_KEY || GEMINI_API_KEY.trim() === "") {
        await runSimulation();
      } else {
        const prompt = `Acționează ca un copywriter de travel cool. Rescrie descrierea: "${locationData.short_description}" pentru "${locationData.name}". 
        Cerințe stricte:
        1. Stil modern, "vibe", folosind emoji-uri.
        2. Maxim 2-3 fraze.
        3. Returnează UN SINGUR paragraf.
        4. NU folosi liste, NU folosi numerotare (1., 2.), NU oferi opțiuni multiple.
        5. Returnează doar textul rescris.`;
        
        const endpoints = [
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${GEMINI_API_KEY}`
        ];

        let success = false;
        let finalData = null;

        for (const url of endpoints) {
            try {
                const response = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
                });
                const data = await response.json();
                if (!data.error && data.candidates && data.candidates[0].content) {
                    finalData = data;
                    success = true;
                    break; 
                }
            } catch (err) { /* continue */ }
        }

        if (success && finalData) {
             let newText = finalData.candidates[0].content.parts[0].text;
             newText = newText.replace(/^\d+\.\s*/, '').trim().replace(/^"/, '').replace(/"$/, ''); 
             setDescription(newText);
        } else {
            throw new Error("Models failed");
        }
      }
      setVibeGenerated(true);
    } catch (error) {
      await runSimulation(); 
      setVibeGenerated(true);
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} bounces={false}>
      <Image source={{ uri: locationData.image_url }} style={[styles.heroImage, { width: width }]} />
      
      <View style={[styles.contentContainer, { backgroundColor: theme.background }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: theme.text }]}>{locationData.name}</Text>
          <View style={styles.ratingBox}>
            <Text style={styles.ratingText}>★ {locationData.rating}</Text>
          </View>
        </View>

        <Text style={[styles.address, { color: theme.textSecondary }]}>📍 {locationData.address}</Text>
        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Despre Locație</Text>
        
        {loadingAI ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FF5733" />
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Generăm vibe-ul...</Text>
          </View>
        ) : (
          <Text style={[styles.description, { color: theme.textSecondary }, vibeGenerated && styles.vibeText]}>
            {description}
          </Text>
        )}

        {!vibeGenerated && (
          <TouchableOpacity style={[styles.aiButton, { backgroundColor: theme.inputBackground, borderColor: theme.border }]} onPress={generateVibeDescription}>
            <Ionicons name="sparkles" size={20} color="#4A90E2" style={{marginRight:8}}/>
            <Text style={styles.aiButtonText}>Generează Vibe Description</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.reserveButton} onPress={handleReservation}>
          <Ionicons name="logo-whatsapp" size={20} color="#fff" style={{marginRight:8}}/>
          <Text style={styles.reserveText}>Rezervă pe WhatsApp</Text>
        </TouchableOpacity>
        <View style={{height: 50}}/>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  heroImage: { height: 300, resizeMode: 'cover' },
  contentContainer: { flex: 1, borderTopLeftRadius: 30, borderTopRightRadius: 30, marginTop: -30, padding: 24 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  title: { fontSize: 26, fontWeight: '800', flex: 1, marginRight: 10 },
  ratingBox: { backgroundColor: '#FFF5CC', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  ratingText: { fontWeight: 'bold', color: '#B38B00' },
  address: { fontSize: 14, marginBottom: 20 },
  divider: { height: 1, marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  description: { fontSize: 16, lineHeight: 24, marginBottom: 20 },
  vibeText: { color: '#2C3E50', fontStyle: 'italic', fontWeight: '500' }, // Poți ajusta culoarea pt dark mode dacă vrei
  aiButton: { flexDirection:'row', padding: 15, borderRadius: 15, alignItems: 'center', justifyContent:'center', marginBottom: 15, borderWidth: 1 },
  aiButtonText: { color: '#4A90E2', fontWeight: '700', fontSize: 15 },
  reserveButton: { flexDirection:'row', backgroundColor: '#25D366', padding: 18, borderRadius: 15, alignItems: 'center', justifyContent:'center', shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 5 },
  reserveText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  loadingContainer: { padding: 20, alignItems: 'center' },
  loadingText: { marginTop: 10, fontStyle: 'italic' }
});