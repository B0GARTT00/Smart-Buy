import React, { useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { groceryStore } from './GroceryStore';
import { historyStore } from './HistoryStore';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { formatPesos } from './utils';

function HomeScreen() {
  useEffect(() => {
    if (groceryStore.load) groceryStore.load();
  }, []);

  const remainingBudget = groceryStore.budget - groceryStore.totalSpent;
  const percentUsed = groceryStore.budget > 0 ? Math.min(100, (groceryStore.totalSpent / groceryStore.budget) * 100) : 0;
  const numItems = groceryStore.items.reduce((sum, item) => sum + (item.quantity || 1), 0);
  
  // Category breakdown with spending (including quantity)
  const categoryData = groceryStore.items.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = { count: 0, total: 0 };
    }
    acc[item.category].count += (item.quantity || 1);
    acc[item.category].total += item.price * (item.quantity || 1);
    return acc;
  }, {});

  const allCategories = historyStore.getAllCategories();

  const getCategoryIcon = (cat) => {
    const catData = allCategories[cat];
    return catData ? catData.icon : '📦';
  };

  const getStatusColor = () => {
    if (remainingBudget < 0) return '#e74c3c';
    if (remainingBudget < groceryStore.budget * 0.1) return '#f39c12';
    return '#27ae60';
  };

  const getStatusMessage = () => {
    if (groceryStore.budget === 0) return '💡 Set a budget to get started';
    if (remainingBudget < 0) return '⚠️ You\'re over budget!';
    if (remainingBudget < groceryStore.budget * 0.1) return '⚡ Almost at your limit';
    if (remainingBudget < groceryStore.budget * 0.3) return '👍 Budget looking good';
    return '✨ Plenty of budget left';
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      {/* Welcome Section */}
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeText}>Welcome back! 👋</Text>
        <Text style={styles.statusMessage}>{getStatusMessage()}</Text>
      </View>

      {/* Main Stats Cards */}
      <View style={styles.mainStatsRow}>
        <View style={[styles.statCard, styles.budgetCard]}>
          <Text style={styles.statIcon}>💰</Text>
          <Text style={styles.statLabel}>Budget</Text>
          <Text style={styles.statValue}>{formatPesos(groceryStore.budget)}</Text>
        </View>
        <View style={[styles.statCard, styles.spentCard]}>
          <Text style={styles.statIcon}>🛒</Text>
          <Text style={styles.statLabel}>Spent</Text>
          <Text style={styles.statValue}>{formatPesos(groceryStore.totalSpent)}</Text>
        </View>
      </View>

      {/* Remaining Budget - Featured */}
      <View style={[styles.remainingCard, { borderColor: getStatusColor() }]}>
        <View style={styles.remainingHeader}>
          <Text style={styles.remainingLabel}>Remaining Budget</Text>
          <Text style={styles.itemsBadge}>{numItems} items</Text>
        </View>
        <Text style={[styles.remainingValue, { color: getStatusColor() }]}>
          {formatPesos(remainingBudget)}
        </Text>
        <View style={styles.progressContainer}>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { 
              width: `${percentUsed}%`, 
              backgroundColor: getStatusColor() 
            }]} />
          </View>
          <Text style={styles.progressText}>{percentUsed.toFixed(0)}% used</Text>
        </View>
      </View>

      {/* Category Breakdown */}
      <View style={styles.breakdownSection}>
        <Text style={styles.sectionTitle}>📊 Spending by Category</Text>
        {Object.keys(categoryData).length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🛍️</Text>
            <Text style={styles.emptyTitle}>No items yet</Text>
            <Text style={styles.emptyText}>Add items to your list to see the breakdown</Text>
          </View>
        ) : (
          <View style={styles.categoryList}>
            {Object.entries(categoryData)
              .sort((a, b) => b[1].total - a[1].total)
              .map(([cat, data], index) => (
                <View key={cat} style={styles.categoryRow}>
                  <View style={styles.categoryLeft}>
                    <Text style={styles.categoryRank}>{index + 1}</Text>
                    <Text style={styles.categoryIcon}>{getCategoryIcon(cat)}</Text>
                    <View>
                      <Text style={styles.categoryName}>{cat}</Text>
                      <Text style={styles.categoryCount}>{data.count} item{data.count !== 1 ? 's' : ''}</Text>
                    </View>
                  </View>
                  <Text style={styles.categoryTotal}>{formatPesos(data.total)}</Text>
                </View>
              ))}
          </View>
        )}
      </View>

      {/* Quick Tips */}
      <View style={styles.tipsSection}>
        <Text style={styles.sectionTitle}>💡 Quick Tips</Text>
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>
            {groceryStore.budget === 0 
              ? "Set your budget in the Budget tab to start tracking your spending!"
              : percentUsed > 80 
                ? "Consider removing some items to stay within budget."
                : "You're doing great! Keep adding items to your list."}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

export default observer(HomeScreen);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  
  // Welcome
  welcomeSection: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16 },
  welcomeText: { fontSize: 24, fontWeight: '800', color: '#1a1a2e' },
  statusMessage: { fontSize: 14, color: '#666', marginTop: 4 },
  
  // Main Stats
  mainStatsRow: { flexDirection: 'row', paddingHorizontal: 12, marginBottom: 12 },
  statCard: { flex: 1, backgroundColor: '#fff', padding: 16, margin: 4, borderRadius: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowOffset: { width: 0, height: 2 } },
  budgetCard: { borderTopWidth: 3, borderTopColor: '#1e90ff' },
  spentCard: { borderTopWidth: 3, borderTopColor: '#f39c12' },
  statIcon: { fontSize: 24, marginBottom: 8 },
  statLabel: { fontSize: 12, color: '#888', fontWeight: '500' },
  statValue: { fontSize: 22, fontWeight: '800', color: '#1a1a2e', marginTop: 4 },
  
  // Remaining Card
  remainingCard: { marginHorizontal: 16, backgroundColor: '#fff', padding: 20, borderRadius: 16, borderWidth: 2, elevation: 3, shadowColor: '#000', shadowOpacity: 0.08, shadowOffset: { width: 0, height: 3 } },
  remainingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  remainingLabel: { fontSize: 14, color: '#666', fontWeight: '600' },
  itemsBadge: { backgroundColor: '#f0f4ff', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 12, fontSize: 12, color: '#1e90ff', fontWeight: '700', overflow: 'hidden' },
  remainingValue: { fontSize: 36, fontWeight: '800', marginVertical: 12 },
  progressContainer: { marginTop: 8 },
  progressBg: { height: 8, backgroundColor: '#eee', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  progressText: { fontSize: 12, color: '#888', marginTop: 6, textAlign: 'right' },
  
  // Breakdown
  breakdownSection: { marginTop: 20, paddingHorizontal: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a2e', marginBottom: 12 },
  categoryList: { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', elevation: 2, shadowColor: '#000', shadowOpacity: 0.04, shadowOffset: { width: 0, height: 2 } },
  categoryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
  categoryLeft: { flexDirection: 'row', alignItems: 'center' },
  categoryRank: { width: 24, fontSize: 12, fontWeight: '700', color: '#aaa' },
  categoryIcon: { fontSize: 20, marginRight: 12 },
  categoryName: { fontSize: 15, fontWeight: '600', color: '#333' },
  categoryCount: { fontSize: 12, color: '#888', marginTop: 2 },
  categoryTotal: { fontSize: 16, fontWeight: '700', color: '#1e90ff' },
  
  // Empty State
  emptyState: { alignItems: 'center', padding: 32, backgroundColor: '#fff', borderRadius: 16 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#333' },
  emptyText: { fontSize: 13, color: '#888', marginTop: 4, textAlign: 'center' },
  
  // Tips
  tipsSection: { marginTop: 20, paddingHorizontal: 16, marginBottom: 24 },
  tipCard: { backgroundColor: '#fff8e1', padding: 16, borderRadius: 12, borderLeftWidth: 4, borderLeftColor: '#f39c12' },
  tipText: { fontSize: 14, color: '#666', lineHeight: 20 },
});


