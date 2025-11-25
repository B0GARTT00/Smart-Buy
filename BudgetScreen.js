import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { groceryStore } from './GroceryStore';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Keyboard } from 'react-native';
import { formatPesos } from './utils';
import { useCustomAlert } from './CustomAlert';

function BudgetScreen() {
  const { showAlert, AlertComponent } = useCustomAlert();
  const [budgetInput, setBudgetInput] = useState('');

  const remaining = groceryStore.budget - groceryStore.totalSpent;
  const percentUsed = groceryStore.budget > 0 
    ? Math.min(100, (groceryStore.totalSpent / groceryStore.budget) * 100) 
    : 0;

  const numItems = groceryStore.items.reduce((sum, item) => sum + (item.quantity || 1), 0);

  const getStatusColor = () => {
    if (remaining < 0) return '#e74c3c';
    if (remaining < groceryStore.budget * 0.1) return '#f39c12';
    return '#27ae60';
  };

  const handleSetBudget = () => {
    const amount = Number(budgetInput.replace(/^₱/, '')) || 0;
    if (amount < 0) {
      showAlert('Invalid Budget', 'Please enter a positive number.', [{ text: 'OK' }], '💰');
      return;
    }
    groceryStore.setBudget(amount);
    setBudgetInput('');
    Keyboard.dismiss();
  };

  const quickAmounts = [500, 1000, 2000, 5000];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 140 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      onScrollBeginDrag={() => Keyboard.dismiss()}
    >
        {/* Header */}
        <View style={styles.headerSection}>
          <Text style={styles.header}>Budget Overview</Text>
          <Text style={styles.subheader}>Manage your grocery spending</Text>
        </View>

        {/* Main Budget Display */}
        <View style={[styles.mainCard, { borderTopColor: getStatusColor() }]}>
          <View style={styles.budgetDisplay}>
            <Text style={styles.budgetLabel}>Current Budget</Text>
            <Text style={styles.budgetAmount}>{formatPesos(groceryStore.budget)}</Text>
          </View>
          
          {/* Progress Ring Visual */}
          <View style={styles.progressSection}>
            <View style={styles.progressCircle}>
              <Text style={styles.progressPercent}>{percentUsed.toFixed(0)}%</Text>
              <Text style={styles.progressSubtext}>used</Text>
            </View>
            <View style={styles.progressStats}>
              <View style={styles.progressStatRow}>
                <View style={[styles.dot, { backgroundColor: '#f39c12' }]} />
                <Text style={styles.progressStatLabel}>Spent</Text>
                <Text style={styles.progressStatValue}>{formatPesos(groceryStore.totalSpent)}</Text>
              </View>
              <View style={styles.progressStatRow}>
                <View style={[styles.dot, { backgroundColor: getStatusColor() }]} />
                <Text style={styles.progressStatLabel}>Remaining</Text>
                <Text style={[styles.progressStatValue, { color: getStatusColor() }]}>{formatPesos(remaining)}</Text>
              </View>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { 
                width: `${percentUsed}%`, 
                backgroundColor: getStatusColor() 
              }]} />
            </View>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>🛒</Text>
            <Text style={styles.statValue}>{numItems}</Text>
            <Text style={styles.statLabel}>Items</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>💸</Text>
            <Text style={styles.statValue}>{numItems > 0 ? formatPesos(groceryStore.totalSpent / numItems) : '₱0'}</Text>
            <Text style={styles.statLabel}>Avg/Item</Text>
          </View>
        </View>

        {/* Set Budget Section */}
        <View style={styles.setBudgetSection}>
          <Text style={styles.sectionTitle}>💰 Set New Budget</Text>
          
          {/* Quick Amounts */}
          <View style={styles.quickAmounts}>
            {quickAmounts.map((amount) => (
              <TouchableOpacity 
                key={amount} 
                style={styles.quickBtn}
                onPress={() => {
                  groceryStore.setBudget(amount);
                }}
              >
                <Text style={styles.quickBtnText}>{formatPesos(amount)}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Custom Input */}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.budgetInput}
              value={budgetInput ? '₱' + budgetInput.replace(/^₱/, '') : ''}
              onChangeText={text => setBudgetInput(text.replace(/^₱/, ''))}
              placeholder="Enter custom amount..."
              keyboardType="numeric"
              placeholderTextColor="#aaa"
            />
            <TouchableOpacity style={styles.setBtn} onPress={handleSetBudget}>
              <Text style={styles.setBtnText}>Set</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Clear Budget */}
        <TouchableOpacity 
          style={styles.clearBtn} 
          onPress={() => {
            showAlert(
              'Reset Budget',
              'Are you sure you want to reset your budget to ₱0?',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Reset', style: 'destructive', onPress: () => groceryStore.setBudget(0) }
              ],
              '🔄'
            );
          }}
        >
          <Text style={styles.clearBtnText}>🔄 Reset Budget</Text>
        </TouchableOpacity>
        <AlertComponent />
    </ScrollView>
  );
}

export default observer(BudgetScreen);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  
  // Header
  headerSection: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  header: { fontSize: 24, fontWeight: '800', color: '#1a1a2e' },
  subheader: { fontSize: 14, color: '#888', marginTop: 4 },
  
  // Main Card
  mainCard: { marginHorizontal: 16, backgroundColor: '#fff', borderRadius: 20, padding: 20, elevation: 4, shadowColor: '#000', shadowOpacity: 0.08, shadowOffset: { width: 0, height: 4 }, borderTopWidth: 4 },
  budgetDisplay: { alignItems: 'center', marginBottom: 20 },
  budgetLabel: { fontSize: 14, color: '#888', fontWeight: '500' },
  budgetAmount: { fontSize: 40, fontWeight: '800', color: '#1a1a2e', marginTop: 4 },
  
  // Progress Section
  progressSection: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  progressCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#f0f4ff', alignItems: 'center', justifyContent: 'center', marginRight: 20 },
  progressPercent: { fontSize: 22, fontWeight: '800', color: '#1e90ff' },
  progressSubtext: { fontSize: 11, color: '#888' },
  progressStats: { flex: 1 },
  progressStatRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 6 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  progressStatLabel: { flex: 1, fontSize: 14, color: '#666' },
  progressStatValue: { fontSize: 16, fontWeight: '700', color: '#333' },
  
  // Progress Bar
  progressBarContainer: { marginTop: 8 },
  progressBg: { height: 10, backgroundColor: '#eee', borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 5 },
  
  // Stats Row
  statsRow: { flexDirection: 'row', paddingHorizontal: 16, marginTop: 16 },
  statCard: { flex: 1, backgroundColor: '#fff', padding: 16, marginHorizontal: 4, borderRadius: 16, alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOpacity: 0.04, shadowOffset: { width: 0, height: 2 } },
  statIcon: { fontSize: 24, marginBottom: 8 },
  statValue: { fontSize: 18, fontWeight: '800', color: '#1a1a2e' },
  statLabel: { fontSize: 12, color: '#888', marginTop: 4 },
  
  // Set Budget Section
  setBudgetSection: { marginTop: 24, marginHorizontal: 16, backgroundColor: '#fff', borderRadius: 16, padding: 20, elevation: 2, shadowColor: '#000', shadowOpacity: 0.04, shadowOffset: { width: 0, height: 2 } },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a2e', marginBottom: 16 },
  
  // Quick Amounts
  quickAmounts: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
  quickBtn: { backgroundColor: '#f0f4ff', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 20, marginRight: 8, marginBottom: 8 },
  quickBtnText: { color: '#1e90ff', fontWeight: '700', fontSize: 14 },
  
  // Input Row
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  budgetInput: { flex: 1, backgroundColor: '#f8f9fa', borderWidth: 1, borderColor: '#e0e0e0', padding: 14, borderRadius: 12, fontSize: 16, marginRight: 10 },
  setBtn: { backgroundColor: '#1e90ff', paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12 },
  setBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  
  // Clear Button
  clearBtn: { marginHorizontal: 16, marginTop: 16, marginBottom: 24, padding: 16, backgroundColor: '#fff', borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#f0f0f0' },
  clearBtnText: { color: '#888', fontWeight: '600', fontSize: 14 },
});


