import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as firebase from '../../firebaseConfig';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { Link } from 'expo-router';

const { width } = Dimensions.get('window');


interface YogaCourse {
  id: string;
  dayOfWeek: string;
  time: string;
  duration: string;
  price: number;
  courseType: string;
  description: string;
}


interface Booking {
    id: string;
    courseType: string;
    classDate: string;
    teacher: string;
    price: number;
    dayOfWeek: string;
    time: string;
}


type DisplayItem = YogaCourse | Booking;

export default function HomeScreen() {
  const [loading, setLoading] = useState(true);
  const [allCourses, setAllCourses] = useState<YogaCourse[]>([]);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dayFilter, setDayFilter] = useState('');
  const [timeFilter, setTimeFilter] = useState('');
  const [activeTab, setActiveTab] = useState<'market' | 'my'>('market');
  
  const user: User | null = firebase.auth.currentUser;


  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(firebase.firestore, "courses"));
      const coursesData = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            dayOfWeek: data.dayOfWeek,
            time: data.time,
            price: data.price,
            courseType: data.type, 
            description: data.description,
            duration: data.duration,
          } as YogaCourse;
      });
      setAllCourses(coursesData);
    } catch (error) {
        console.error("Error fetching courses from Firestore: ", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchMyBookings = useCallback(async () => {
      if (!user) return;
      setLoading(true);
      try {
          const bookingsRef = collection(firebase.firestore, 'bookings');
          const q = query(bookingsRef, where("userId", "==", user.uid));
          
          const querySnapshot = await getDocs(q);
          const bookingsData = querySnapshot.docs.map(doc => {
              const data = doc.data();
              return {
                  id: doc.id,
                  courseType: data.courseType,
                  classDate: data.classDate,
                  teacher: data.teacher,
                  price: data.price,
                  dayOfWeek: data.dayOfWeek, 
                  time: data.courseTime,
              } as Booking;
          });
          setMyBookings(bookingsData);
      } catch (error) {
          console.error("Error fetching my bookings: ", error);
      } finally {
          setLoading(false);
          setRefreshing(false);
      }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchCourses();
      fetchMyBookings();
    }
  }, [user, fetchCourses, fetchMyBookings]); 

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    if(activeTab === 'market') {
        fetchCourses();
    } else {
        fetchMyBookings();
    }
  }, [activeTab, fetchCourses, fetchMyBookings]);
  
  const currentData: DisplayItem[] = activeTab === 'market' ? allCourses : myBookings;

  const filteredData = currentData.filter(item => {
    const searchTypeLower = searchQuery.toLowerCase();
    const dayFilterLower = dayFilter.toLowerCase();
    const timeFilterLower = timeFilter.toLowerCase();

    const itemTypeLower = (item.courseType || '').toLowerCase(); 
    const itemDayLower = (item.dayOfWeek || '').toLowerCase();
    const itemTimeLower = (item.time || '').toLowerCase();

    const typeMatch = itemTypeLower.includes(searchTypeLower);
    const dayMatch = itemDayLower.includes(dayFilterLower);
    const timeMatch = itemTimeLower.includes(timeFilterLower);

    return typeMatch && dayMatch && timeMatch;
  });
  
  if (loading || !user) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Yoga Courses</Text>
        <View style={styles.tabButtons}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'market' && styles.activeTabButton]}
            onPress={() => setActiveTab('market')}
          >
            <MaterialCommunityIcons name="compass" size={20} color={activeTab === 'market' ? '#ffffff' : '#64748b'} />
            <Text style={[styles.tabButtonText, activeTab === 'market' && styles.activeTabButtonText]}>Discover</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === 'my' && styles.activeTabButton]}
            onPress={() => setActiveTab('my')}
          >
            <MaterialCommunityIcons name="bookmark" size={20} color={activeTab === 'my' ? '#ffffff' : '#64748b'} />
            <Text style={[styles.tabButtonText, activeTab === 'my' && styles.activeTabButtonText]}>My Courses</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
            <MaterialCommunityIcons name="magnify" size={20} color="#2563eb" />
            <TextInput
                style={styles.searchInput}
                placeholder="Search by course type..."
                placeholderTextColor="#94a3b8"
                value={searchQuery}
                onChangeText={setSearchQuery}
            />
        </View>
        <View style={styles.advancedSearchContainer}>
            <View style={[styles.searchBar, styles.halfSearchBar]}>
                <MaterialCommunityIcons name="calendar-week" size={20} color="#2563eb" />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Day of week"
                    placeholderTextColor="#94a3b8"
                    value={dayFilter}
                    onChangeText={setDayFilter}
                />
            </View>
            <View style={[styles.searchBar, styles.halfSearchBar]}>
                <MaterialCommunityIcons name="clock-outline" size={20} color="#2563eb" />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Time"
                    placeholderTextColor="#94a3b8"
                    value={timeFilter}
                    onChangeText={setTimeFilter}
                />
            </View>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563eb']} />
        }
      >
        {filteredData.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="cloud-off-outline" size={48} color="#94a3b8" />
            <Text style={styles.emptyTitle}>
              {activeTab === 'market' ? 'No courses available' : 'You have no courses booked'}
            </Text>
            <Text style={styles.emptySubtitle}>Pull down to refresh</Text>
          </View>
        ) : (
          <View style={styles.courseList}>
            {filteredData.map((item) => {
              const isBooking = 'classDate' in item;

              return (
                <View key={item.id} style={styles.courseCard}>
                  <View style={styles.cardHeader}>
                    <View style={styles.courseIconContainer}>
                      <MaterialCommunityIcons name={isBooking ? "bookmark-check" : "yoga"} size={28} color="#ffffff" />
                    </View>
                    <View style={styles.priceTag}>
                      <Text style={styles.coursePrice}>{`£${item.price.toFixed(2)}`}</Text>
                    </View>
                  </View>
                  <View style={styles.cardContent}>
                    <Text style={styles.courseTitle}>{item.courseType}</Text>
                    
                    {isBooking ? (
                      <View>
                        <View style={styles.metaItem}>
                            <MaterialCommunityIcons name="calendar" size={16} color="#2563eb" />
                            <Text style={styles.metaText}>Date: {(item as Booking).classDate}</Text>
                        </View>
                        <View style={[styles.metaItem, {marginTop: 8}]}>
                            <MaterialCommunityIcons name="account-tie" size={16} color="#2563eb" />
                            <Text style={styles.metaText}>Teacher: {(item as Booking).teacher}</Text>
                        </View>
                      </View>
                    ) : (
                      <>
                        <Text style={styles.courseDescription}>{(item as YogaCourse).description}</Text>
                        <View style={styles.courseMeta}>
                            <View style={styles.metaItem}>
                                <MaterialCommunityIcons name="calendar-week" size={16} color="#2563eb" />
                                <Text style={styles.metaText}>{`${item.dayOfWeek} at ${item.time}`}</Text>
                            </View>
                            <View style={styles.metaItem}>
                                <MaterialCommunityIcons name="clock-outline" size={16} color="#2563eb" />
                                <Text style={styles.metaText}>{`${(item as YogaCourse).duration} mins`}</Text>
                            </View>
                        </View>
                      </>
                    )}
                  </View>
                  
                  {!isBooking && (
                    <Link href={`/${item.id}` as any} asChild>
                      <TouchableOpacity style={styles.actionButton}>
                        <MaterialCommunityIcons name="plus" size={18} color="#ffffff" style={styles.buttonIcon} />
                        <Text style={styles.actionButtonText}>View Classes</Text>
                      </TouchableOpacity>
                    </Link>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0f8ff' },
  emptySubtitle: { fontSize: 14, color: '#94a3b8', marginTop: 8 },
  container: { flex: 1, backgroundColor: '#f0f8ff' },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 15 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#2563eb', marginBottom: 15 },
  tabButtons: { flexDirection: 'row', gap: 10 },
  tabButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 16, borderWidth: 1, borderColor: '#3b82f6', flex: 1, justifyContent: 'center' },
  activeTabButton: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  tabButtonText: { fontSize: 14, fontWeight: '600', color: '#3b82f6', marginLeft: 8 },
  activeTabButtonText: { color: '#ffffff' },
  searchContainer: { paddingHorizontal: 20, paddingBottom: 20, },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 12, paddingHorizontal: 16, borderWidth: 1, borderColor: '#3b82f6', height: 52, },
  searchInput: { flex: 1, fontSize: 16, color: '#2563eb', marginLeft: 12, },
  advancedSearchContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, },
  halfSearchBar: { width: '48%', },
  scrollView: { flex: 1, paddingHorizontal: 20 },
  emptyContainer: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 16, color: '#3b82f6', marginTop: 16, fontWeight: '600' },
  courseList: { paddingBottom: 20 },
  courseCard: { backgroundColor: '#ffffff', borderRadius: 20, marginBottom: 20, borderWidth: 1, borderColor: '#3b82f6', shadowColor: '#2563eb', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 8, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingBottom: 15, backgroundColor: '#f0f8ff' },
  courseIconContainer: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#2563eb', alignItems: 'center', justifyContent: 'center', shadowColor: '#2563eb', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  priceTag: { backgroundColor: '#ffffff', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: '#3b82f6' },
  coursePrice: { fontSize: 16, fontWeight: '800', color: '#2563eb' },
  enrolledPrice: { color: '#059669' },
  cardContent: { padding: 20, paddingTop: 0, paddingBottom: 0 }, // Giảm padding bottom
  courseTitle: { fontSize: 20, fontWeight: '700', color: '#1e293b', marginBottom: 12, lineHeight: 26 },
  courseDescription: { fontSize: 15, color: '#64748b', lineHeight: 22, marginBottom: 20 },
  courseMeta: { flexDirection: 'row', gap: 20, marginBottom: 20 },
  metaItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 }, // Thêm margin bottom cho booking
  metaText: { fontSize: 14, color: '#64748b', marginLeft: 6, fontWeight: '500' },
  actionButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#2563eb', paddingVertical: 16, paddingHorizontal: 20, margin: 20, borderRadius: 16, shadowColor: '#2563eb', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  continueButton: { backgroundColor: '#059669', shadowColor: '#059669' },
  buttonIcon: { marginRight: 8 },
  actionButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
});