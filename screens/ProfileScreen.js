import React, { useContext, useState } from 'react';
import { 
  View, Text, Image, StyleSheet, TouchableOpacity, TextInput, 
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, useColorScheme,
  LayoutAnimation // <-- Folosim doar asta, fără UIManager.setLayoutAnimation...
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import Colors from '../constants/Colors';

export default function ProfileScreen() {
  const { user, logout, updateUser, changeEmail, changePassword, isLoading } = useContext(AuthContext);
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  
  const [activeMode, setActiveModeState] = useState('view'); 
  const [newName, setNewName] = useState(user?.displayName || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Aceasta va anima automat orice schimbare de layout (înălțime, apariție elemente)
  const setActiveMode = (mode) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
    setActiveModeState(mode);
  };

  const resetForm = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
    setActiveModeState('view');
    setCurrentPassword('');
    setNewEmail('');
    setNewPassword('');
    setConfirmNewPassword('');
    setNewName(user?.displayName || '');
  };

  const handleUpdateProfile = async () => {
    if (!newName.trim()) return Alert.alert("Eroare", "Numele nu poate fi gol.");
    try {
      await updateUser(newName);
      Alert.alert("Succes", "Profil actualizat!");
      resetForm();
    } catch (err) { Alert.alert("Eroare", "Nu s-a putut actualiza profilul."); }
  };

  const handleChangeEmail = async () => {
    if (!currentPassword || !newEmail) return Alert.alert("Eroare", "Completează câmpurile.");
    try {
      await changeEmail(currentPassword, newEmail);
      Alert.alert("Succes", "Email schimbat!");
      resetForm();
    } catch (err) { Alert.alert("Eroare", "Parolă incorectă sau email invalid."); }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) return Alert.alert("Eroare", "Completează câmpurile.");
    if (newPassword !== confirmNewPassword) return Alert.alert("Eroare", "Parolele nu coincid.");
    try {
      await changePassword(currentPassword, newPassword);
      Alert.alert("Succes", "Parolă schimbată!");
      resetForm();
    } catch (err) { Alert.alert("Eroare", "Parola actuală incorectă."); }
  };

  const avatarSource = user?.photoURL 
    ? { uri: user.photoURL } 
    : { uri: 'https://cdn-icons-png.flaticon.com/512/149/149071.png' };

  const ActionButtons = ({ onSave }) => (
    <View style={styles.editRow}>
      <TouchableOpacity style={[styles.actionBtn, styles.cancelBtn, { backgroundColor: theme.inputBackground, borderColor: theme.border }]} onPress={resetForm}>
        <Text style={[styles.cancelText, { color: theme.text }]}>Anulează</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.actionBtn, styles.saveBtn]} onPress={onSave} disabled={isLoading}>
        {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Salvează</Text>}
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{flex: 1}}>
      <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={{paddingBottom: 40}}>
        <View style={styles.headerBg} />
        
        <View style={styles.profileContent}>
          <View style={styles.avatarContainer}>
            <Image source={avatarSource} style={styles.avatar} />
            {activeMode === 'edit_profile' && (
              <View style={styles.editBadge}><Ionicons name="camera" size={14} color="#fff" /></View>
            )}
          </View>

          {activeMode === 'edit_profile' ? (
            <View style={[styles.formSection, { backgroundColor: theme.card }]}>
              <Text style={[styles.sectionHeader, { color: theme.text }]}>Editează Numele</Text>
              <TextInput 
                style={[styles.input, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.border }]} 
                value={newName} onChangeText={setNewName} placeholder="Numele tău" placeholderTextColor={theme.textSecondary} 
              />
              <ActionButtons onSave={handleUpdateProfile} />
            </View>
          ) : (
            <>
              <Text style={[styles.name, { color: theme.text }]}>{user?.displayName || "Utilizator"}</Text>
              <Text style={[styles.email, { color: theme.textSecondary }]}>{user?.email}</Text>
            </>
          )}

          {activeMode === 'change_email' && (
            <View style={[styles.formSection, { backgroundColor: theme.card }]}>
              <Text style={[styles.sectionHeader, { color: theme.text }]}>Schimbă Email</Text>
              <TextInput style={[styles.input, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.border }]} placeholder="Parola Actuală" placeholderTextColor={theme.textSecondary} secureTextEntry value={currentPassword} onChangeText={setCurrentPassword} />
              <TextInput style={[styles.input, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.border }]} placeholder="Email Nou" placeholderTextColor={theme.textSecondary} value={newEmail} onChangeText={setNewEmail} autoCapitalize="none" />
              <ActionButtons onSave={handleChangeEmail} />
            </View>
          )}

          {activeMode === 'change_password' && (
            <View style={[styles.formSection, { backgroundColor: theme.card }]}>
              <Text style={[styles.sectionHeader, { color: theme.text }]}>Schimbă Parola</Text>
              <TextInput style={[styles.input, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.border }]} placeholder="Parola Actuală" placeholderTextColor={theme.textSecondary} secureTextEntry value={currentPassword} onChangeText={setCurrentPassword} />
              <TextInput style={[styles.input, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.border }]} placeholder="Parola Nouă" placeholderTextColor={theme.textSecondary} secureTextEntry value={newPassword} onChangeText={setNewPassword} />
              <TextInput style={[styles.input, { backgroundColor: theme.inputBackground, color: theme.text, borderColor: theme.border }]} placeholder="Confirmă Parola" placeholderTextColor={theme.textSecondary} secureTextEntry value={confirmNewPassword} onChangeText={setConfirmNewPassword} />
              <ActionButtons onSave={handleChangePassword} />
            </View>
          )}

          {activeMode === 'view' && (
            <View style={styles.actionsContainer}>
              <View style={[styles.statsCard, { backgroundColor: theme.card }]}>
                <View style={styles.statItem}>
                  <Text style={[styles.statNumber, { color: theme.text }]}>12</Text>
                  <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Locații</Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
                <View style={styles.statItem}>
                  <Text style={[styles.statNumber, { color: theme.text }]}>5</Text>
                  <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Review-uri</Text>
                </View>
              </View>

              <TouchableOpacity style={[styles.actionBtn, styles.menuBtn, { backgroundColor: theme.card }]} onPress={() => setActiveMode('edit_profile')}>
                <Ionicons name="person-circle-outline" size={22} color={theme.text} style={{marginRight: 10}} />
                <Text style={[styles.menuText, { color: theme.text }]}>Editează Profilul</Text>
                <Ionicons name="chevron-forward" size={20} color={theme.icon} style={{marginLeft: 'auto'}} />
              </TouchableOpacity>

              <TouchableOpacity style={[styles.actionBtn, styles.menuBtn, { backgroundColor: theme.card }]} onPress={() => setActiveMode('change_email')}>
                <Ionicons name="mail-outline" size={22} color={theme.text} style={{marginRight: 10}} />
                <Text style={[styles.menuText, { color: theme.text }]}>Schimbă Email</Text>
                <Ionicons name="chevron-forward" size={20} color={theme.icon} style={{marginLeft: 'auto'}} />
              </TouchableOpacity>

              <TouchableOpacity style={[styles.actionBtn, styles.menuBtn, { backgroundColor: theme.card }]} onPress={() => setActiveMode('change_password')}>
                <Ionicons name="lock-closed-outline" size={22} color={theme.text} style={{marginRight: 10}} />
                <Text style={[styles.menuText, { color: theme.text }]}>Schimbă Parola</Text>
                <Ionicons name="chevron-forward" size={20} color={theme.icon} style={{marginLeft: 'auto'}} />
              </TouchableOpacity>

              <TouchableOpacity onPress={logout} style={[styles.actionBtn, styles.logoutBtn]}>
                <Ionicons name="log-out-outline" size={22} color="#d32f2f" style={{marginRight: 10}} />
                <Text style={styles.logoutText}>Deconectare</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBg: { height: 160, backgroundColor: '#FF5733', borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  profileContent: { alignItems: 'center', marginTop: -60, paddingHorizontal: 20 },
  avatarContainer: { position: 'relative', marginBottom: 10 },
  avatar: { width: 110, height: 110, borderRadius: 55, borderWidth: 4, borderColor: '#fff', backgroundColor: '#f0f0f0' },
  editBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#333', padding: 6, borderRadius: 15, borderWidth: 2, borderColor: '#fff' },
  name: { fontSize: 24, fontWeight: 'bold', marginTop: 5 },
  email: { fontSize: 14, marginBottom: 20 },
  statsCard: { flexDirection: 'row', width: '100%', padding: 20, borderRadius: 16, shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 10, elevation: 4, justifyContent: 'space-around', marginBottom: 25 },
  statItem: { alignItems: 'center' },
  statNumber: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 12, marginTop: 2 },
  statDivider: { width: 1, height: '80%' },
  actionsContainer: { width: '100%' },
  actionBtn: { flexDirection: 'row', paddingVertical: 16, width: '100%', borderRadius: 14, alignItems: 'center', marginBottom: 12 },
  menuBtn: { paddingHorizontal: 20, elevation: 2, shadowColor: "#000", shadowOpacity: 0.05 },
  menuText: { fontWeight: '600', fontSize: 16 },
  formSection: { width: '100%', padding: 20, borderRadius: 16, elevation: 3, marginTop: 10 },
  sectionHeader: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  input: { padding: 14, borderRadius: 10, borderWidth: 1, marginBottom: 12, fontSize: 16 },
  editRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  cancelBtn: { width: '48%', justifyContent: 'center', borderWidth: 1 },
  cancelText: { fontWeight: '600' },
  saveBtn: { backgroundColor: '#25D366', width: '48%', justifyContent: 'center' },
  saveText: { color: '#fff', fontWeight: 'bold' },
  logoutBtn: { backgroundColor: '#ffebee', justifyContent: 'center', marginTop: 20, borderWidth: 1, borderColor: '#ffcdd2' },
  logoutText: { color: '#d32f2f', fontWeight: 'bold', fontSize: 16 }
});