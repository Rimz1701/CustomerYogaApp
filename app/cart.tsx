import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useCart } from '../context/CartContext';
import * as firebase from '../firebaseConfig';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'expo-router';
import { User } from 'firebase/auth';

export default function CartScreen() {
    const { cart, clearCart, itemCount, removeFromCart } = useCart();
    const [loading, setLoading] = React.useState(false);
    const router = useRouter();

    const totalPrice = cart.reduce((sum, item) => sum + item.price, 0);

    const handleConfirmBooking = async () => {
        const user: User | null = firebase.auth.currentUser;
        if (!user) {
            Alert.alert("Error", "You must be logged in to book classes.");
            return;
        }
        setLoading(true);
        try {
            const bookingsCollectionRef = collection(firebase.firestore, 'bookings');
            const bookingPromises = cart.map(item => {
                return addDoc(bookingsCollectionRef, {
                    userId: user.uid,
                    userEmail: user.email,
                    courseId: item.courseId,
                    instanceId: item.instanceId,
                    courseType: item.courseType,
                    classDate: item.date,
                    teacher: item.teacher,
                    price: item.price,
                    bookingTimestamp: serverTimestamp(),
                    dayOfWeek: item.dayOfWeek,
                    courseTime: item.time,
                });
            });
            await Promise.all(bookingPromises);
            Alert.alert(
                "Booking Confirmed!",
                "Your booking information has been successfully saved. Please make your payment at the studio."
            );
            clearCart();
            router.back();
        } catch (error) {
            console.error("Error confirming booking:", error);
            Alert.alert("Error", "Could not complete your booking. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={cart}
                keyExtractor={(item) => item.instanceId}
                renderItem={({ item }) => (
                    <View style={styles.cartItemContainer}>
                        <View style={styles.cartItemCard}>
                            <View style={styles.cardHeader}>
                                <View style={styles.courseIconContainer}>
                                    <MaterialCommunityIcons name="bookmark-check" size={28} color="#ffffff" />
                                </View>
                                <View style={styles.priceTag}>
                                    <Text style={styles.coursePrice}>£{item.price.toFixed(2)}</Text>
                                </View>
                            </View>
                            <View style={styles.cardContent}>
                                <Text style={styles.courseTitle}>{item.courseType}</Text>
                                <View style={styles.courseMeta}>
                                    <View style={styles.metaItem}>
                                        <MaterialCommunityIcons name="calendar" size={16} color="#2563eb" />
                                        <Text style={styles.metaText}>{item.date}</Text>
                                    </View>
                                    <View style={styles.metaItem}>
                                        <MaterialCommunityIcons name="account-tie" size={16} color="#2563eb" />
                                        <Text style={styles.metaText}>{item.teacher}</Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                        {/* NÚT XÓA */}
                        <TouchableOpacity 
                            onPress={() => removeFromCart(item.instanceId)}
                            style={styles.deleteButton}
                        >
                            <MaterialCommunityIcons name="close-circle" size={32} color="#ef4444" />
                        </TouchableOpacity>
                    </View>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons name="cart-off" size={60} color="#94a3b8" />
                        <Text style={styles.emptyText}>Your cart is empty.</Text>
                        <TouchableOpacity onPress={() => router.replace('/(tabs)')}>
                            <Text style={styles.browseText}>Browse Courses</Text>
                        </TouchableOpacity>
                    </View>
                }
                contentContainerStyle={{ flexGrow: 1, paddingTop: 10 }}
            />

            {itemCount > 0 && (
                <View style={styles.footer}>
                    <View style={styles.totalContainer}>
                        <Text style={styles.totalText}>Total Payment:</Text>
                        <Text style={styles.totalPrice}>£{totalPrice.toFixed(2)}</Text>
                    </View>
                    <TouchableOpacity 
                        style={[styles.actionButton, loading && { backgroundColor: '#94a3b8' }]} 
                        onPress={handleConfirmBooking}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#ffffff" />
                        ) : (
                            <>
                                <MaterialCommunityIcons name="check-circle" size={18} color="#ffffff" style={styles.buttonIcon}/>
                                <Text style={styles.actionButtonText}>Confirm Booking</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0f8ff',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 18,
        color: '#64748b',
        marginTop: 16,
        fontWeight: '500',
    },
    browseText: {
        fontSize: 16,
        color: '#2563eb',
        fontWeight: 'bold',
        marginTop: 20,
        padding: 10,
    },
    cartItemContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 10,
    },
    cartItemCard: {
        flex: 1,
        backgroundColor: '#ffffff',
        borderRadius: 20,
        marginVertical: 10,
        borderWidth: 1,
        borderColor: '#3b82f6',
        shadowColor: '#2563eb',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8,
        overflow: 'hidden',
    },
    deleteButton: {
        padding: 5,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingBottom: 15,
        backgroundColor: '#f0f8ff',
    },
    courseIconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#2563eb',
        alignItems: 'center',
        justifyContent: 'center',
    },
    priceTag: {
        backgroundColor: '#ffffff',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: '#3b82f6',
    },
    coursePrice: {
        fontSize: 16,
        fontWeight: '800',
        color: '#2563eb',
    },
    cardContent: {
        padding: 20,
        paddingTop: 0,
    },
    courseTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: 20,
    },
    courseMeta: {
        flexDirection: 'row',
        gap: 20,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    metaText: {
        fontSize: 14,
        color: '#64748b',
        marginLeft: 6,
        fontWeight: '500',
    },
    footer: {
        borderTopWidth: 1,
        borderColor: '#e2e8f0',
        padding: 20,
        backgroundColor: '#ffffff',
    },
    totalContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    totalText: {
        fontSize: 18,
        color: '#64748b',
        fontWeight: '500',
    },
    totalPrice: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#2563eb',
        paddingVertical: 16,
        borderRadius: 16,
        shadowColor: '#2563eb',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    actionButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '700',
    },
    buttonIcon: {
        marginRight: 8,
    },
});