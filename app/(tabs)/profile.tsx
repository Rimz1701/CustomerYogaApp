import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signOut, updateProfile, deleteUser, User } from 'firebase/auth';
import * as firebase from '../../firebaseConfig';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
  const router = useRouter();
  const user: User | null = firebase.auth.currentUser;
  
  const [isEditingName, setIsEditingName] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    signOut(firebase.auth);
  };

  const handleUpdateName = () => {
    if (!user) return;
    setLoading(true);
    updateProfile(user, { displayName: displayName })
    .then(() => {
      Alert.alert("Success", "Your name has been updated.");
      setIsEditingName(false);
    }).catch((error) => {
      Alert.alert("Error", error.message);
    }).finally(() => {
      setLoading(false);
    });
  };

  const handleDeleteAccount = () => {
    if (!user) return;

    Alert.alert(
      "Delete Account",
      "Are you sure you want to delete your account? This will permanently remove all your data, including booked classes.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive", 
          onPress: () => {
            deleteUser(user).catch((error) => {
              if (error.code === 'auth/requires-recent-login') {
                Alert.alert(
                  "Action Required",
                  "This action is sensitive and requires recent authentication. Please log out and log back in to delete your account."
                );
              } else {
                Alert.alert("Error", error.message);
              }
            });
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <MaterialCommunityIcons name="account-circle" size={80} color="#ffffff" />
          </View>
          {isEditingName ? (
            <View style={styles.editNameContainer}>
              <TextInput style={styles.nameInput} value={displayName} onChangeText={setDisplayName} placeholder="Enter your name" autoFocus={true}/>
              <TouchableOpacity onPress={handleUpdateName} style={styles.saveButton} disabled={loading}>
                {loading ? <ActivityIndicator size="small"/> : <MaterialCommunityIcons name="check" size={24} color="#16a34a" />}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setIsEditingName(false)} style={styles.saveButton}>
                <MaterialCommunityIcons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.displayNameContainer}>
              <Text style={styles.userName}>{user?.displayName || "Set Your Name"}</Text>
              <TouchableOpacity onPress={() => { setDisplayName(user?.displayName || ''); setIsEditingName(true); }}>
                <MaterialCommunityIcons name="pencil" size={20} color="#64748b" style={{ marginLeft: 10 }}/>
              </TouchableOpacity>
            </View>
          )}
          <Text style={styles.userEmail}>{user?.email}</Text>
        </View>

        <View style={styles.actionsSection}>
            <Text style={styles.sectionTitle}>Account Settings</Text>
            <TouchableOpacity style={styles.actionItem} onPress={() => router.push('/change-password')}>
                <MaterialCommunityIcons name="lock-outline" size={24} color="#2563eb" />
                <Text style={styles.actionText}>Change Password</Text>
                <MaterialCommunityIcons name="chevron-right" size={24} color="#94a3b8" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionItem} onPress={handleDeleteAccount}>
                <MaterialCommunityIcons name="account-remove-outline" size={24} color="#ef4444" />
                <Text style={[styles.actionText, {color: '#ef4444'}]}>Delete Account</Text>
                <MaterialCommunityIcons name="chevron-right" size={24} color="#94a3b8" />
            </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <MaterialCommunityIcons name="logout" size={20} color="#ef4444" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0f8ff',
    },
    scrollViewContent: {
        padding: 20,
    },
    profileHeader: {
        alignItems: 'center',
        backgroundColor: '#ffffff',
        padding: 30,
        borderRadius: 20,
        marginBottom: 30,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#2563eb',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    displayNameContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    userName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    userEmail: {
        fontSize: 16,
        color: '#64748b',
        marginTop: 8,
    },
    editNameContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
    },
    nameInput: {
        flex: 1,
        borderBottomWidth: 1.5,
        borderColor: '#2563eb',
        paddingVertical: 8,
        fontSize: 20,
        color: '#1e293b',
        textAlign: 'center',
    },
    saveButton: {
        padding: 8,
        marginLeft: 10,
    },
    actionsSection: {
        backgroundColor: '#ffffff',
        borderRadius: 20,
        padding: 10,
        marginBottom: 30,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#334155',
        paddingHorizontal: 10,
        paddingTop: 10,
        paddingBottom: 15,
    },
    actionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 10,
        borderTopWidth: 1,
        borderColor: '#f1f5f9'
    },
    actionText: {
        flex: 1,
        fontSize: 16,
        color: '#1e293b',
        marginLeft: 15,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fee2e2',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#fca5a5'
    },
    logoutText: {
        color: '#ef4444',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
});