import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

const TabNavbar = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { key: 'Home', label: 'Home', icon: '🏠' },
    { key: 'List', label: 'List', icon: '📝' },
    { key: 'Budget', label: 'Budget', icon: '💰' },
    { key: 'Analytics', label: 'Stats', icon: '📊' },
    { key: 'Categories', label: 'Tags', icon: '🏷️' },
  ];

  return (
    <View style={styles.tabNavbar}>
      {tabs.map((tab) => (
        <TouchableOpacity 
          key={tab.key}
          style={[styles.tabItem, activeTab === tab.key && styles.activeTabItem]}
          onPress={() => setActiveTab(tab.key)}
        >
          <Text style={styles.tabIcon}>{tab.icon}</Text>
          <Text style={[styles.tabLabel, activeTab === tab.key && styles.activeTabLabel]}>
            {tab.label}
          </Text>
          {activeTab === tab.key && <View style={styles.activeIndicator} />}
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  tabNavbar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingTop: 8,
    paddingBottom: 12,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 16,
    zIndex: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    flex: 1,
  },
  activeTabItem: {
    backgroundColor: '#f0f7ff',
  },
  tabIcon: {
    fontSize: 18,
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#888',
  },
  activeTabLabel: {
    color: '#1e90ff',
    fontWeight: '700',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: 0,
    width: 14,
    height: 2,
    backgroundColor: '#1e90ff',
    borderRadius: 1,
  },
});

export default TabNavbar;
