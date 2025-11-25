import { makeAutoObservable, runInAction } from "mobx";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { historyStore } from './HistoryStore';

class GroceryStore {
  items = [];
  budget = 0;

  constructor() {
    makeAutoObservable(this);
  }

  async load() {
    try {
      const raw = await AsyncStorage.getItem('@groceryStore');
      if (raw) {
        const data = JSON.parse(raw);
        runInAction(() => {
          // ensure older data without categories or quantity still works
          this.items = (data.items || []).map(it => ({
            name: it.name,
            price: typeof it.price === 'number' ? it.price : Number(it.price) || 0,
            category: it.category || 'General',
            quantity: typeof it.quantity === 'number' ? it.quantity : 1
          }));
          this.budget = typeof data.budget === 'number' ? data.budget : 0;
        });
      }
    } catch (e) {
      // ignore load errors
      console.warn('Failed to load store', e);
    }
  }

  async save() {
    try {
      await AsyncStorage.setItem(
        '@groceryStore',
        JSON.stringify({ items: this.items, budget: this.budget })
      );
    } catch (e) {
      console.warn('Failed to save store', e);
    }
  }

  setBudget(amount) {
    this.budget = amount;
    this.save();
  }

  addItem(name, price, category = 'General', quantity = 1) {
    const newItem = { name, price, category, quantity };
    this.items.push(newItem);
    this.save();
    
    // Record in history for suggestions
    historyStore.recordPurchase(newItem);
    // Update spending history
    this.updateSpendingHistory();
  }

  editItem(index, name, price, category = 'General', quantity = 1) {
    if (index >= 0 && index < this.items.length) {
      this.items[index] = { name, price, category, quantity };
      this.save();
      this.updateSpendingHistory();
    }
  }

  removeItem(index) {
    if (index >= 0 && index < this.items.length) {
      this.items.splice(index, 1);
      this.save();
      this.updateSpendingHistory();
    }
  }

  clearItems() {
    this.items = [];
    this.save();
    this.updateSpendingHistory();
  }

  updateSpendingHistory() {
    const totalAmount = this.totalSpent;
    const itemCount = this.items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    historyStore.recordSpending(totalAmount, itemCount);
  }

  get totalSpent() {
    return this.items.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
  }

  get isOverBudget() {
    return this.totalSpent > this.budget;
  }
}

export const groceryStore = new GroceryStore();
