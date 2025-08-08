import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential, User } from 'firebase/auth';
import * as firebase from '../firebaseConfig';

export default function ChangePasswordScreen() {
    const router = useRouter();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    
    const user: User | null = firebase.auth.currentUser;

    const handleChangePassword = () => {
        setError('');

        if (!user || !user.email) {
            Alert.alert("Error", "No user found. Please log in again.");
            router.replace('/login');
            return;
        }

        if (!currentPassword || !newPassword || !confirmPassword) {
            setError("Please fill in all fields.");
            return;
        }
        if (newPassword.length < 6) {
            setError("New password should be at least 6 characters.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setError("The new passwords do not match.");
            return;
        }

        setLoading(true);

        const credential = EmailAuthProvider.credential(user.email, currentPassword);

        reauthenticateWithCredential(user, credential)
            .then(() => {
                console.log("User re-authenticated successfully.");
                return updatePassword(user, newPassword);
            })
            .then(() => {
                Alert.alert("Success", "Your password has been updated successfully.");
                router.back();
            })
            .catch((authError) => {
                console.error("Password change error:", authError.code);
                if (authError.code === 'auth/wrong-password'|| authError.code === 'auth/invalid-credential') {
                    setError("The current password you entered is incorrect. Please try again.");
                } else {
                    Alert.alert("Error", "An error occurred. Please try again.");
                }
            })
            .finally(() => {
                setLoading(false);
            });
    };

    if (!user) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
                    <Text>Loading user information...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#1e293b" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Change Password</Text>
            </View>

            <View style={styles.formContainer}>
                <Text style={styles.label}>Current Password</Text>
                <TextInput
                    style={[styles.input, error.includes('current password') && styles.errorInput]}
                    secureTextEntry
                    value={currentPassword}
                    onChangeText={(text) => {
                        setCurrentPassword(text);
                        if (error) setError('');
                    }}
                    placeholder="Enter your current password"
                />
                
                <Text style={styles.label}>New Password</Text>
                <TextInput
                    style={[styles.input, (error.includes('New password') || error.includes('passwords do not match')) && styles.errorInput]}
                    secureTextEntry
                    value={newPassword}
                    onChangeText={(text) => {
                        setNewPassword(text);
                        if (error) setError('');
                    }}
                    placeholder="Enter new password (min. 6 characters)"
                />
                
                <Text style={styles.label}>Confirm New Password</Text>
                <TextInput
                    style={[styles.input, error.includes('passwords do not match') && styles.errorInput]}
                    secureTextEntry
                    value={confirmPassword}
                    onChangeText={(text) => {
                        setConfirmPassword(text);
                        if (error) setError('');
                    }}
                    placeholder="Confirm new password"
                />

                {error ? <Text style={styles.errorText}>{error}</Text> : null}

                <TouchableOpacity 
                    style={[styles.actionButton, loading && { backgroundColor: '#94a3b8' }]} 
                    onPress={handleChangePassword}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#ffffff" />
                    ) : (
                        <Text style={styles.actionButtonText}>Update Password</Text>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f8ff' },
    header: { flexDirection: 'row', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderColor: '#e2e8f0' },
    backButton: { padding: 8 },
    headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1e293b', marginLeft: 10 },
    formContainer: { padding: 20 },
    label: { fontSize: 16, color: '#334155', marginBottom: 8, fontWeight: '500' },
    input: {
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: 15,
        fontSize: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#cbd5e1',
    },
    errorInput: {
        borderColor: '#ef4444', 
    },
    errorText: {
        color: '#ef4444',
        fontSize: 14,
        marginBottom: 20,
        marginTop: -15, 
        textAlign: 'center',
    },
    actionButton: { 
        backgroundColor: '#2563eb', 
        padding: 16, 
        borderRadius: 12, 
        alignItems: 'center',
        marginTop: 10, 
    },
    actionButtonText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold' },
});