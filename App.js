import React, { useState, useEffect, useCallback } from 'react';
import HomeScreen from './HomeScreen';
import ListScreen from './ListScreen';
import BudgetScreen from './BudgetScreen';
import AnalyticsScreen from './AnalyticsScreen';
import CategoriesScreen from './CategoriesScreen';
import TabNavbar from './TabNavbar';
import { observer } from 'mobx-react-lite';
import { groceryStore } from './GroceryStore';
import { historyStore } from './HistoryStore';
import { View, Text, StyleSheet, StatusBar, Animated, Image } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

const App = observer(() => {
  const [activeTab, setActiveTab] = useState('Home');
  const [appIsReady, setAppIsReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const fadeAnim = useState(new Animated.Value(1))[0];
  const scaleAnim = useState(new Animated.Value(0.8))[0];
  const logoOpacity = useState(new Animated.Value(0))[0];

  useEffect(() => {
    // Start logo animation
    Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 4,
          tension: 40,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    async function prepare() {
      try {
        // Load data from storage
        await groceryStore.load();
        await historyStore.load();
        // Brief delay for splash effect
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (e) {
        console.warn(e);
      } finally {
        setAppIsReady(true);
      }
    }

    prepare();
  }, []);

  const hideSplash = useCallback(async () => {
    await SplashScreen.hideAsync();
    
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 400,
      useNativeDriver: true,
    }).start(() => {
      setShowSplash(false);
    });
  }, [fadeAnim]);

  useEffect(() => {
    if (appIsReady) {
      hideSplash();
    }
  }, [appIsReady, hideSplash]);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#1e90ff" barStyle="light-content" />
      
      {/* Animated Splash Screen */}
      {showSplash && (
        <Animated.View style={[styles.splashContainer, { opacity: fadeAnim }]}>
          <Animated.View style={{ opacity: logoOpacity, transform: [{ scale: scaleAnim }] }}>
            <Image source={require('./smartbuy.png')} style={styles.splashLogo} />
            <Text style={styles.splashTitle}>Smart Buy</Text>
            <Text style={styles.splashSubtitle}>Your grocery companion</Text>
          </Animated.View>
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        </Animated.View>
      )}
      
      {/* Header */}
      <View style={styles.header}>
        <Image source={require('./smartbuy.png')} style={styles.headerLogo} />
        <Text style={styles.headerText}>Smart Buy</Text>
      </View>

      {/* Active Screen */}
      {activeTab === 'Home' && <HomeScreen />}
      {activeTab === 'List' && <ListScreen />}
      {activeTab === 'Budget' && <BudgetScreen />}
      {activeTab === 'Analytics' && <AnalyticsScreen />}
      {activeTab === 'Categories' && <CategoriesScreen />}

      {/* Bottom Navigation */}
      <TabNavbar activeTab={activeTab} setActiveTab={setActiveTab} />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 80,
    paddingTop: 100,
    backgroundColor: "#f8f9fa",
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 90,
    backgroundColor: '#1e90ff',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingBottom: 12,
    zIndex: 50,
    elevation: 8,
    shadowColor: '#1e90ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  headerLogo: {
    width: 32,
    height: 32,
    marginRight: 10,
    borderRadius: 6,
  },
  headerText: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  // Splash Screen
  splashContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#1e90ff',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  splashLogo: {
    width: 120,
    height: 120,
    borderRadius: 24,
    marginBottom: 20,
    alignSelf: 'center',
  },
  splashTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
  },
  splashSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 8,
    textAlign: 'center',
  },
  loadingContainer: {
    position: 'absolute',
    bottom: 80,
  },
  loadingText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
  },
});

export default App;
