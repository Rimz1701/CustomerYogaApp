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
import { signInWithEmailAndPassword } from 'firebase/auth';


export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    if (email === '' || password === '') {
      Alert.alert('Input required', 'Please enter your email and password.');
      return;
    }

    setLoading(true);
    signInWithEmailAndPassword(firebase.auth, email, password)
      .then(userCredentials => {
        console.log('User logged in:', userCredentials.user.email);
      })
      .catch(error => {
        let errorMessage = 'An unknown error occurred.';
        if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
          errorMessage = 'Invalid email or password.';
        } else if (error.code === 'auth/invalid-email') {
          errorMessage = 'That email address is invalid!';
        }
        Alert.alert('Login Failed', errorMessage);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleCreateAccount = () => {
    router.push('/signup');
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
                <MaterialCommunityIcons name="yoga" size={60} color="#ffffff" />
              </View>
              <Text style={styles.title}>AURA YOGA</Text>
            </View>
            
            <View style={styles.formSection}>
              <Text style={styles.welcomeText}>Welcome Back</Text>
              <Text style={styles.loginSubtitle}>Sign in to continue your journey</Text>
              
              <View style={styles.form}>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>EMAIL</Text>
                  <View style={styles.inputWrapper}>
                    <MaterialCommunityIcons name="email-outline" size={20} color="#64748b" style={styles.inputIcon} />
                    <TextInput style={styles.input} placeholder="Enter your email" placeholderTextColor="#94a3b8" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
                  </View>
                </View>
                
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>PASSWORD</Text>
                  <View style={styles.inputWrapper}>
                    <MaterialCommunityIcons name="lock-outline" size={20} color="#64748b" style={styles.inputIcon} />
                    <TextInput style={styles.input} placeholder="Enter your password" placeholderTextColor="#94a3b8" value={password} onChangeText={setPassword} secureTextEntry />
                  </View>
                </View>
                
                <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={loading}>
                  <View style={styles.gradientButton}>
                    {loading ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <>
                        <MaterialCommunityIcons name="login" size={20} color="#ffffff" style={styles.buttonIcon} />
                        <Text style={styles.buttonText}>Sign In</Text>
                      </>
                    )}
                  </View>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.createButton} onPress={handleCreateAccount} disabled={loading}>
                  <MaterialCommunityIcons name="account-plus" size={20} color="#3b82f6" style={styles.buttonIcon} />
                  <Text style={styles.createButtonText}>Create Account</Text>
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
    container: { flex: 1, backgroundColor: '#ffffff' }, keyboardView: { flex: 1 }, backgroundGradient: { flex: 1, backgroundColor: '#f8fafc' }, content: { flex: 1, justifyContent: 'center', paddingHorizontal: 30 }, logoSection: { alignItems: 'center', marginBottom: 60 }, logoContainer: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#2563eb', justifyContent: 'center', alignItems: 'center', marginBottom: 15 }, crest: { fontSize: 60, marginBottom: 15 }, title: { fontSize: 36, fontWeight: '900', color: '#2563eb', textAlign: 'center', letterSpacing: 2, marginBottom: 5 }, subtitle: { fontSize: 18, color: '#64748b', textAlign: 'center', fontWeight: '600', letterSpacing: 1, marginBottom: 5 }, motto: { fontSize: 14, color: '#3b82f6', textAlign: 'center', fontWeight: '500', fontStyle: 'italic' }, formSection: { marginTop: 40 }, welcomeText: { fontSize: 28, fontWeight: '700', color: '#1e293b', textAlign: 'center', marginBottom: 5 }, loginSubtitle: { fontSize: 16, color: '#64748b', textAlign: 'center', marginBottom: 30 }, form: { width: '100%' }, inputContainer: { marginBottom: 25 }, inputLabel: { fontSize: 12, color: '#64748b', fontWeight: '600', marginBottom: 8, letterSpacing: 1 }, inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 16, paddingHorizontal: 20, borderWidth: 1, borderColor: '#e2e8f0' }, inputIcon: { marginRight: 15 }, input: { flex: 1, paddingVertical: 20, color: '#1e293b', fontSize: 16, fontWeight: '400' }, loginButton: { marginBottom: 20, borderRadius: 16, overflow: 'hidden' }, gradientButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 20, backgroundColor: '#2563eb' }, buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '700', letterSpacing: 1, marginLeft: 10 }, buttonIcon: { marginRight: 10 }, createButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent', borderRadius: 16, paddingVertical: 20, borderWidth: 2, borderColor: '#3b82f6' }, createButtonText: { color: '#3b82f6', fontSize: 16, fontWeight: '600', letterSpacing: 1, marginLeft: 10 },
});