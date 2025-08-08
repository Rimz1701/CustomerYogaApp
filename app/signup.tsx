import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as firebase from '../firebaseConfig'; 
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';

export default function SignupScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateAccount = () => {
    if (email === '' || password === '' || fullName === '') {
        Alert.alert('Input required', 'Please fill in all fields.');
        return;
    }
    setLoading(true);
    createUserWithEmailAndPassword(firebase.auth, email, password)
        .then(userCredentials => {
            console.log('Account created!', userCredentials.user.email);
            return updateProfile(userCredentials.user, {
                displayName: fullName,
            });
        })
        .catch(error => {
            console.log("Firebase Signup Error Code:", error.code);
            console.log("Firebase Signup Error Message:", error.message);

            let errorMessage = error.message; 
            
            if (error.code === 'auth/email-already-in-use') {
                errorMessage = 'That email address is already in use!';
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = 'That email address is invalid!';
            } else if (error.code === 'auth/weak-password') {
                errorMessage = 'Password should be at least 6 characters.';
            }
            
            Alert.alert('Signup Failed', errorMessage);
        })
        .finally(() => {
            setLoading(false);
        });
};

  const handleBackToLogin = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.backgroundGradient}>
          <View style={styles.content}>
            <View style={styles.logoSection}>
              <View style={styles.logoContainer}>
                <MaterialCommunityIcons name="account-plus" size={60} color="#ffffff" />
              </View>
              <Text style={styles.title}>JOIN US</Text>
              <Text style={styles.subtitle}>Begin Your Journey</Text>
            </View>
            
            <View style={styles.formSection}>
              <Text style={styles.welcomeText}>Create Account</Text>
              <Text style={styles.signupSubtitle}>Join our yoga community today</Text>
              
              <View style={styles.form}>
                <View style={styles.inputContainer}><Text style={styles.inputLabel}>FULL NAME</Text><View style={styles.inputWrapper}><MaterialCommunityIcons name="account-outline" size={20} color="#64748b" style={styles.inputIcon} /><TextInput style={styles.input} placeholder="Enter your full name" placeholderTextColor="#94a3b8" value={fullName} onChangeText={setFullName} autoCapitalize="words" /></View></View>
                <View style={styles.inputContainer}><Text style={styles.inputLabel}>EMAIL</Text><View style={styles.inputWrapper}><MaterialCommunityIcons name="email-outline" size={20} color="#64748b" style={styles.inputIcon} /><TextInput style={styles.input} placeholder="Enter your email" placeholderTextColor="#94a3b8" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" /></View></View>
                <View style={styles.inputContainer}><Text style={styles.inputLabel}>PASSWORD</Text><View style={styles.inputWrapper}><MaterialCommunityIcons name="lock-outline" size={20} color="#64748b" style={styles.inputIcon} /><TextInput style={styles.input} placeholder="Create a password" placeholderTextColor="#94a3b8" value={password} onChangeText={setPassword} secureTextEntry /></View></View>
                
                <TouchableOpacity style={styles.createButton} onPress={handleCreateAccount} disabled={loading}>
                  <View style={styles.gradientButton}>
                    {loading ? (
                        <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                        <>
                            <MaterialCommunityIcons name="check-circle" size={20} color="#ffffff" style={styles.buttonIcon} />
                            <Text style={styles.buttonText}>Create Account</Text>
                        </>
                    )}
                  </View>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.backButton} onPress={handleBackToLogin} disabled={loading}>
                  <MaterialCommunityIcons name="arrow-left" size={20} color="#3b82f6" style={styles.buttonIcon} />
                  <Text style={styles.backButtonText}>Back to Login</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#ffffff' }, keyboardView: { flex: 1 }, backgroundGradient: { flex: 1, backgroundColor: '#f8fafc' }, content: { flex: 1, justifyContent: 'center', paddingHorizontal: 30 }, logoSection: { alignItems: 'center', marginBottom: 60 }, logoContainer: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#2563eb', justifyContent: 'center', alignItems: 'center', marginBottom: 20 }, logo: { fontSize: 80, marginBottom: 20 }, title: { fontSize: 36, fontWeight: '900', color: '#2563eb', textAlign: 'center', letterSpacing: 2, marginBottom: 10 }, subtitle: { fontSize: 16, color: '#64748b', textAlign: 'center', fontWeight: '300', letterSpacing: 1 }, formSection: { width: '100%' }, welcomeText: { fontSize: 24, fontWeight: '700', color: '#1e293b', textAlign: 'center', marginBottom: 10 }, signupSubtitle: { fontSize: 16, color: '#64748b', textAlign: 'center', marginBottom: 30 }, form: { width: '100%' }, inputContainer: { marginBottom: 25 }, inputLabel: { fontSize: 12, color: '#64748b', fontWeight: '600', marginBottom: 8, letterSpacing: 1 }, inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 16, paddingHorizontal: 20, borderWidth: 1, borderColor: '#e2e8f0' }, inputIcon: { marginRight: 15 }, input: { flex: 1, paddingVertical: 20, color: '#1e293b', fontSize: 16, fontWeight: '400' }, createButton: { marginBottom: 20, borderRadius: 16, overflow: 'hidden' }, gradientButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 20, backgroundColor: '#2563eb' }, buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '700', letterSpacing: 1, marginLeft: 10 }, buttonIcon: { marginRight: 10 }, backButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent', borderRadius: 16, paddingVertical: 20, borderWidth: 2, borderColor: '#3b82f6' }, backButtonText: { color: '#3b82f6', fontSize: 16, fontWeight: '600', letterSpacing: 1, marginLeft: 10 },
});