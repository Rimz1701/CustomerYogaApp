import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import * as firebase from '../firebaseConfig';
import { useCart, CartItem } from '../context/CartContext';

interface YogaCourse {
    id: string;
    type: string;
    description: string;
    price: number; 
    dayOfWeek: string;
    time: string; 
}

interface ClassInstance {
    id: string;
    date: string;
    teacher: string;
    comment?: string;
}

export default function CourseDetailScreen() {
    const router = useRouter();
    const { courseId } = useLocalSearchParams<{ courseId: string }>();
    const { addToCart } = useCart();

    const [loading, setLoading] = useState(true);
    const [course, setCourse] = useState<YogaCourse | null>(null);
    const [instances, setInstances] = useState<ClassInstance[]>([]);

    const fetchCourseDetails = useCallback(async () => {
        if (!courseId) return;
        setLoading(true);
        try {
            const courseDocRef = doc(firebase.firestore, 'courses', courseId);
            const courseDoc = await getDoc(courseDocRef);
            if (courseDoc.exists()) {
                setCourse({ id: courseDoc.id, ...courseDoc.data() } as YogaCourse);
            } else {
                Alert.alert('Error', 'Course not found.');
                router.back();
                return;
            }

            const instancesCollectionRef = collection(courseDocRef, 'instances');
            const instancesSnapshot = await getDocs(instancesCollectionRef);
            const instancesData = instancesSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as ClassInstance[];
            setInstances(instancesData);

        } catch (error) {
            console.error("Error fetching course details:", error);
            Alert.alert('Error', 'Could not fetch course details.');
        } finally {
            setLoading(false);
        }
    }, [courseId]);

    useEffect(() => {
        fetchCourseDetails();
    }, [fetchCourseDetails]);

    const handleAddToCart = (instance: ClassInstance) => {
        if (!course) return;
        
        const newItem: CartItem = {
            courseId: course.id,
            courseType: course.type,
            price: course.price,
            instanceId: instance.id,
            date: instance.date,
            teacher: instance.teacher,
            dayOfWeek: course.dayOfWeek,
            time: course.time,  
        };
        addToCart(newItem);
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    if (!course) {
        return (
            <SafeAreaView style={styles.container}>
                <Text>Course not found.</Text>
            </SafeAreaView>
        );
    }

    const renderInstance = ({ item }: { item: ClassInstance }) => (
        <View style={styles.instanceCard}>
            <View style={styles.instanceHeader}>
                <MaterialCommunityIcons name="calendar" size={24} color="#2563eb" />
                <Text style={styles.instanceDate}>{item.date}</Text>
            </View>
            <View style={styles.instanceRow}>
                <MaterialCommunityIcons name="account-tie" size={20} color="#64748b" /> 
                <Text style={styles.instanceTeacher}>Teacher: {item.teacher}</Text>
            </View>
            {item.comment && (
                <View style={styles.instanceRow}>
                    <MaterialCommunityIcons name="comment-text-outline" size={20} color="#64748b" />
                    <Text style={styles.instanceComment}>{item.comment}</Text>
                </View>
            )}
            {/* Cập nhật onPress để gọi hàm handleAddToCart */}
            <TouchableOpacity 
                style={styles.bookButton}
                onPress={() => handleAddToCart(item)}
            >
                <Text style={styles.bookButtonText}>Add to Cart</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#ffffff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{course.type}</Text>
            </View>
            
            <FlatList
                data={instances}
                renderItem={renderInstance}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={
                    <View style={styles.courseDescriptionContainer}>
                        <Text style={styles.courseDescription}>{course.description}</Text>
                    </View>
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No upcoming classes for this course.</Text>
                    </View>
                }
                contentContainerStyle={styles.listContent}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    container: { flex: 1, backgroundColor: '#f0f8ff' },
    header: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#2563eb', padding: 15, paddingTop: 40, paddingBottom: 20 },
    backButton: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, padding: 8, marginRight: 15 },
    headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#ffffff' },
    courseDescriptionContainer: { padding: 20, backgroundColor: '#ffffff', borderBottomWidth: 1, borderColor: '#e2e8f0' },
    courseDescription: { fontSize: 16, color: '#64748b', lineHeight: 24 },
    listContent: { paddingBottom: 20 },
    instanceCard: { backgroundColor: '#ffffff', borderRadius: 12, marginHorizontal: 15, marginTop: 15, padding: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
    instanceHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    instanceDate: { fontSize: 18, fontWeight: 'bold', color: '#1e293b', marginLeft: 10 },
    instanceRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    instanceTeacher: { fontSize: 16, color: '#334155', marginLeft: 10 },
    instanceComment: { fontSize: 14, color: '#64748b', marginLeft: 10, fontStyle: 'italic' },
    bookButton: { backgroundColor: '#16a34a', borderRadius: 8, paddingVertical: 12, marginTop: 15, alignItems: 'center' },
    bookButtonText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold' },
    emptyContainer: { alignItems: 'center', marginTop: 50 },
    emptyText: { fontSize: 16, color: '#94a3b8' },
});