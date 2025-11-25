import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { historyStore } from './HistoryStore';
import { formatPesos } from './utils';
import { LineChart, BarChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

function AnalyticsScreen() {
  const [activeTab, setActiveTab] = useState('weekly');
  
  const weeklyData = historyStore.getWeeklySpending();
  const monthlyData = historyStore.getMonthlySpending();
  const frequentItems = historyStore.getFrequentItems(5);
  const totalStats = historyStore.getTotalStats();

  const chartConfig = {
    backgroundColor: '#fff',
    backgroundGradientFrom: '#fff',
    backgroundGradientTo: '#fff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(30, 144, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(102, 102, 102, ${opacity})`,
    style: { borderRadius: 16 },
    propsForDots: {
      r: '5',
      strokeWidth: '2',
      stroke: '#1e90ff',
    },
    propsForBackgroundLines: {
      strokeDasharray: '',
      stroke: '#f0f0f0',
    },
  };

  const weeklyChartData = {
    labels: weeklyData.map(d => d.label),
    datasets: [{ data: weeklyData.map(d => d.amount || 0) }],
  };

  const monthlyChartData = {
    labels: monthlyData.map(d => d.label),
    datasets: [{ data: monthlyData.map(d => d.amount || 0) }],
  };

  const hasData = weeklyData.some(d => d.amount > 0) || monthlyData.some(d => d.amount > 0);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.headerSection}>
        <Text style={styles.header}>📊 Analytics</Text>
        <Text style={styles.subheader}>Track your spending trends</Text>
      </View>

      {/* Summary Stats */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📅</Text>
          <Text style={styles.statValue}>{totalStats.daysTracked}</Text>
          <Text style={styles.statLabel}>Days Tracked</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>💰</Text>
          <Text style={styles.statValue}>{formatPesos(totalStats.totalSpent)}</Text>
          <Text style={styles.statLabel}>Total Spent</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📈</Text>
          <Text style={styles.statValue}>{formatPesos(totalStats.avgPerDay)}</Text>
          <Text style={styles.statLabel}>Avg/Day</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>🛒</Text>
          <Text style={styles.statValue}>{totalStats.totalItems}</Text>
          <Text style={styles.statLabel}>Total Items</Text>
        </View>
      </View>

      {/* Chart Toggle */}
      <View style={styles.toggleContainer}>
        <TouchableOpacity
          style={[styles.toggleBtn, activeTab === 'weekly' && styles.toggleActive]}
          onPress={() => setActiveTab('weekly')}
        >
          <Text style={[styles.toggleText, activeTab === 'weekly' && styles.toggleTextActive]}>
            Weekly
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, activeTab === 'monthly' && styles.toggleActive]}
          onPress={() => setActiveTab('monthly')}
        >
          <Text style={[styles.toggleText, activeTab === 'monthly' && styles.toggleTextActive]}>
            Monthly
          </Text>
        </TouchableOpacity>
      </View>

      {/* Chart */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>
          {activeTab === 'weekly' ? '📆 Last 7 Days' : '📅 Last 4 Weeks'}
        </Text>
        
        {hasData ? (
          activeTab === 'weekly' ? (
            <LineChart
              data={weeklyChartData}
              width={screenWidth - 48}
              height={200}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
              formatYLabel={(value) => `₱${Math.round(value)}`}
            />
          ) : (
            <BarChart
              data={monthlyChartData}
              width={screenWidth - 48}
              height={200}
              chartConfig={chartConfig}
              style={styles.chart}
              showValuesOnTopOfBars
              formatYLabel={(value) => `₱${Math.round(value)}`}
            />
          )
        ) : (
          <View style={styles.noDataBox}>
            <Text style={styles.noDataIcon}>📭</Text>
            <Text style={styles.noDataTitle}>No spending data yet</Text>
            <Text style={styles.noDataText}>
              Add items to your grocery list and complete shopping to see trends
            </Text>
          </View>
        )}
      </View>

      {/* Daily Breakdown */}
      {activeTab === 'weekly' && hasData && (
        <View style={styles.breakdownSection}>
          <Text style={styles.sectionTitle}>📋 Daily Breakdown</Text>
          {weeklyData.map((day, index) => (
            <View key={index} style={styles.breakdownRow}>
              <View style={styles.breakdownLeft}>
                <Text style={styles.breakdownDay}>{day.label}</Text>
                <Text style={styles.breakdownDate}>{day.date}</Text>
              </View>
              <View style={styles.breakdownRight}>
                <Text style={styles.breakdownAmount}>{formatPesos(day.amount)}</Text>
                <Text style={styles.breakdownItems}>{day.items} items</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Frequent Items */}
      <View style={styles.frequentSection}>
        <Text style={styles.sectionTitle}>⭐ Frequently Bought</Text>
        {frequentItems.length === 0 ? (
          <View style={styles.emptyFrequent}>
            <Text style={styles.emptyText}>No purchase history yet</Text>
          </View>
        ) : (
          frequentItems.map((item, index) => (
            <View key={index} style={styles.frequentRow}>
              <View style={styles.frequentRank}>
                <Text style={styles.rankText}>{index + 1}</Text>
              </View>
              <View style={styles.frequentInfo}>
                <Text style={styles.frequentName}>{item.name}</Text>
                <Text style={styles.frequentMeta}>
                  {item.category} • Avg {formatPesos(item.avgPrice)}
                </Text>
              </View>
              <View style={styles.frequentCount}>
                <Text style={styles.countNumber}>{item.count}×</Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

export default observer(AnalyticsScreen);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  
  // Header
  headerSection: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  header: { fontSize: 24, fontWeight: '800', color: '#1a1a2e' },
  subheader: { fontSize: 14, color: '#888', marginTop: 4 },
  
  // Stats Grid
  statsGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    paddingHorizontal: 12, 
    marginBottom: 16 
  },
  statCard: { 
    width: '48%', 
    backgroundColor: '#fff', 
    padding: 16, 
    margin: '1%', 
    borderRadius: 16, 
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
  },
  statIcon: { fontSize: 24, marginBottom: 8 },
  statValue: { fontSize: 18, fontWeight: '800', color: '#1a1a2e' },
  statLabel: { fontSize: 12, color: '#888', marginTop: 4 },
  
  // Toggle
  toggleContainer: { 
    flexDirection: 'row', 
    marginHorizontal: 16, 
    marginBottom: 12, 
    backgroundColor: '#f0f0f0', 
    borderRadius: 12, 
    padding: 4 
  },
  toggleBtn: { 
    flex: 1, 
    paddingVertical: 10, 
    alignItems: 'center', 
    borderRadius: 10 
  },
  toggleActive: { backgroundColor: '#fff', elevation: 2 },
  toggleText: { fontSize: 14, fontWeight: '600', color: '#888' },
  toggleTextActive: { color: '#1e90ff' },
  
  // Chart Card
  chartCard: { 
    marginHorizontal: 16, 
    backgroundColor: '#fff', 
    borderRadius: 16, 
    padding: 16, 
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
  },
  chartTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a2e', marginBottom: 16 },
  chart: { borderRadius: 12, marginLeft: -8 },
  
  // No Data
  noDataBox: { alignItems: 'center', padding: 32 },
  noDataIcon: { fontSize: 48, marginBottom: 12 },
  noDataTitle: { fontSize: 16, fontWeight: '700', color: '#333' },
  noDataText: { fontSize: 13, color: '#888', textAlign: 'center', marginTop: 8 },
  
  // Breakdown
  breakdownSection: { marginHorizontal: 16, marginTop: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a2e', marginBottom: 12 },
  breakdownRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    backgroundColor: '#fff', 
    padding: 14, 
    borderRadius: 12, 
    marginBottom: 8,
    elevation: 1,
  },
  breakdownLeft: {},
  breakdownDay: { fontSize: 15, fontWeight: '600', color: '#333' },
  breakdownDate: { fontSize: 12, color: '#888', marginTop: 2 },
  breakdownRight: { alignItems: 'flex-end' },
  breakdownAmount: { fontSize: 16, fontWeight: '700', color: '#1e90ff' },
  breakdownItems: { fontSize: 12, color: '#888', marginTop: 2 },
  
  // Frequent Items
  frequentSection: { marginHorizontal: 16, marginTop: 20, marginBottom: 24 },
  frequentRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    padding: 14, 
    borderRadius: 12, 
    marginBottom: 8,
    elevation: 1,
  },
  frequentRank: { 
    width: 32, 
    height: 32, 
    borderRadius: 16, 
    backgroundColor: '#f0f4ff', 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginRight: 12 
  },
  rankText: { fontSize: 14, fontWeight: '700', color: '#1e90ff' },
  frequentInfo: { flex: 1 },
  frequentName: { fontSize: 15, fontWeight: '600', color: '#333' },
  frequentMeta: { fontSize: 12, color: '#888', marginTop: 2 },
  frequentCount: { 
    backgroundColor: '#e8f4fd', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 12 
  },
  countNumber: { fontSize: 14, fontWeight: '700', color: '#1e90ff' },
  emptyFrequent: { backgroundColor: '#fff', padding: 24, borderRadius: 12, alignItems: 'center' },
  emptyText: { color: '#888', fontSize: 14 },
});
