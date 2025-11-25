import { makeAutoObservable, runInAction } from "mobx";
import AsyncStorage from '@react-native-async-storage/async-storage';

class HistoryStore {
  // Track item purchase history: { itemName: { count: number, lastPurchased: Date, category: string, avgPrice: number } }
  itemHistory = {};
  
  // Track spending history: [{ date: string, amount: number, items: number }]
  spendingHistory = [];
  
  // Custom categories: { categoryName: { icon: string, color: string } }
  customCategories = {};

  constructor() {
    makeAutoObservable(this);
    this.load();
  }

  async load() {
    try {
      const raw = await AsyncStorage.getItem('@historyStore');
      if (raw) {
        const data = JSON.parse(raw);
        runInAction(() => {
          this.itemHistory = data.itemHistory || {};
          this.spendingHistory = data.spendingHistory || [];
          this.customCategories = data.customCategories || {};
        });
      }
    } catch (e) {
      console.warn('Failed to load history store', e);
    }
  }

  async save() {
    try {
      await AsyncStorage.setItem(
        '@historyStore',
        JSON.stringify({
          itemHistory: this.itemHistory,
          spendingHistory: this.spendingHistory,
          customCategories: this.customCategories,
        })
      );
    } catch (e) {
      console.warn('Failed to save history store', e);
    }
  }

  // ========== Item History Methods ==========
  
  recordPurchase(item) {
    const name = item.name.toLowerCase().trim();
    const existing = this.itemHistory[name] || { count: 0, avgPrice: 0, category: item.category };
    
    // Update rolling average price
    const totalCount = existing.count + (item.quantity || 1);
    const totalPrice = existing.avgPrice * existing.count + item.price * (item.quantity || 1);
    
    this.itemHistory[name] = {
      count: totalCount,
      avgPrice: totalPrice / totalCount,
      category: item.category || existing.category,
      lastPurchased: new Date().toISOString(),
      displayName: item.name, // Keep original casing
    };
    this.save();
  }

  getFrequentItems(limit = 10) {
    return Object.entries(this.itemHistory)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, limit)
      .map(([key, data]) => ({
        name: data.displayName || key,
        count: data.count,
        avgPrice: data.avgPrice,
        category: data.category,
        lastPurchased: data.lastPurchased,
      }));
  }

  getSuggestions(query, limit = 5) {
    const q = query.toLowerCase().trim();
    if (!q) return this.getFrequentItems(limit);
    
    return Object.entries(this.itemHistory)
      .filter(([key]) => key.includes(q))
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, limit)
      .map(([key, data]) => ({
        name: data.displayName || key,
        count: data.count,
        avgPrice: data.avgPrice,
        category: data.category,
      }));
  }

  // ========== Spending History Methods ==========
  
  recordSpending(totalAmount, itemCount) {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    
    // Check if we already have an entry for today
    const existingIndex = this.spendingHistory.findIndex(e => e.date === today);
    
    if (existingIndex >= 0) {
      // Update existing entry
      this.spendingHistory[existingIndex] = {
        date: today,
        amount: totalAmount,
        items: itemCount,
      };
    } else {
      // Add new entry
      this.spendingHistory.push({
        date: today,
        amount: totalAmount,
        items: itemCount,
      });
    }
    
    // Keep only last 30 days
    this.spendingHistory = this.spendingHistory
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 30);
    
    this.save();
  }

  getWeeklySpending() {
    const last7Days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      
      const entry = this.spendingHistory.find(e => e.date === dateStr);
      last7Days.push({
        date: dateStr,
        label: dayName,
        amount: entry ? entry.amount : 0,
        items: entry ? entry.items : 0,
      });
    }
    
    return last7Days;
  }

  getMonthlySpending() {
    const last4Weeks = [];
    const today = new Date();
    
    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date(today);
      weekStart.setDate(weekStart.getDate() - (i + 1) * 7);
      const weekEnd = new Date(today);
      weekEnd.setDate(weekEnd.getDate() - i * 7);
      
      const weekEntries = this.spendingHistory.filter(e => {
        const entryDate = new Date(e.date);
        return entryDate >= weekStart && entryDate < weekEnd;
      });
      
      const total = weekEntries.reduce((sum, e) => sum + e.amount, 0);
      const items = weekEntries.reduce((sum, e) => sum + e.items, 0);
      
      last4Weeks.push({
        label: `Week ${4 - i}`,
        amount: total,
        items: items,
      });
    }
    
    return last4Weeks;
  }

  getTotalStats() {
    const totalSpent = this.spendingHistory.reduce((sum, e) => sum + e.amount, 0);
    const totalItems = this.spendingHistory.reduce((sum, e) => sum + e.items, 0);
    const avgPerDay = this.spendingHistory.length > 0 ? totalSpent / this.spendingHistory.length : 0;
    
    return {
      totalSpent,
      totalItems,
      avgPerDay,
      daysTracked: this.spendingHistory.length,
    };
  }

  // ========== Category Management Methods ==========
  
  getDefaultCategories() {
    return {
      'General': { icon: '📦', color: '#e8f4fd' },
      'Produce': { icon: '🥬', color: '#e8f5e9' },
      'Dairy': { icon: '🥛', color: '#fff8e1' },
      'Meat': { icon: '🥩', color: '#ffebee' },
      'Bakery': { icon: '🍞', color: '#fff3e0' },
      'Frozen': { icon: '🧊', color: '#e3f2fd' },
      'Beverages': { icon: '🥤', color: '#f3e5f5' },
      'Snacks': { icon: '🍪', color: '#fce4ec' },
    };
  }

  getAllCategories() {
    return { ...this.getDefaultCategories(), ...this.customCategories };
  }

  getCategoryNames() {
    return Object.keys(this.getAllCategories());
  }

  getCategory(name) {
    const all = this.getAllCategories();
    return all[name] || { icon: '📦', color: '#e8f4fd' };
  }

  addCategory(name, icon, color) {
    if (!name.trim()) return false;
    this.customCategories[name.trim()] = { icon: icon || '📦', color: color || '#e8f4fd' };
    this.save();
    return true;
  }

  updateCategory(name, icon, color) {
    // Only allow updating custom categories
    if (this.customCategories[name]) {
      this.customCategories[name] = { icon, color };
      this.save();
      return true;
    }
    return false;
  }

  deleteCategory(name) {
    // Only allow deleting custom categories
    if (this.customCategories[name]) {
      delete this.customCategories[name];
      this.save();
      return true;
    }
    return false;
  }

  isCustomCategory(name) {
    return !!this.customCategories[name];
  }
}

export const historyStore = new HistoryStore();
