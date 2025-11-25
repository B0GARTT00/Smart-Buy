import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { groceryStore } from './GroceryStore';
import { historyStore } from './HistoryStore';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity } from 'react-native';
import DismissKeyboardView from './DismissKeyboardView';
import { formatPesos } from './utils';
import { useCustomAlert } from './CustomAlert';

function ListScreen() {
  const { showAlert, AlertComponent } = useCustomAlert();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [editingIndex, setEditingIndex] = useState(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editQuantity, setEditQuantity] = useState('1');
  const [showAddForm, setShowAddForm] = useState(false);
  const [addName, setAddName] = useState('');
  const [addPrice, setAddPrice] = useState('');
  const [addCategory, setAddCategory] = useState('General');
  const [addQuantity, setAddQuantity] = useState('1');
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Get suggestions based on input
  const suggestions = addName.length > 0 ? historyStore.getSuggestions(addName, 5) : historyStore.getFrequentItems(5);
  const allCategories = historyStore.getAllCategories();

  const colorForCategory = (cat) => {
    const catData = allCategories[cat];
    return catData ? catData.color : '#e8f4fd';
  };

  const getCategoryIcon = (cat) => {
    const catData = allCategories[cat];
    return catData ? catData.icon : '📦';
  };

  const items = groceryStore.items.filter((it) => {
    const q = query.trim().toLowerCase();
    if (q && !it.name.toLowerCase().includes(q)) return false;
    if (categoryFilter && categoryFilter !== 'All' && it.category !== categoryFilter) return false;
    return true;
  });

  const startEdit = (index) => {
    const item = groceryStore.items[index];
    setEditingIndex(index);
    setEditName(item.name);
    setEditPrice(String(item.price));
    setEditCategory(item.category || 'General');
    setEditQuantity(String(item.quantity || 1));
  };

  const saveEdit = () => {
    const price = Number(editPrice);
    const qty = Number(editQuantity) || 1;
    if (!editName.trim() || Number.isNaN(price) || price < 0) {
      showAlert('Invalid Input', 'Please check the item name and price.', [{ text: 'OK' }], '⚠️');
      return;
    }
    if (qty < 1) {
      showAlert('Invalid Quantity', 'Quantity must be at least 1.', [{ text: 'OK' }], '🔢');
      return;
    }
    groceryStore.editItem(editingIndex, editName.trim(), price, editCategory.trim() || 'General', qty);
    setEditingIndex(null);
  };

  const addItem = () => {
    const price = Number(addPrice);
    const qty = Number(addQuantity) || 1;
    if (!addName.trim() || Number.isNaN(price) || price < 0) {
      showAlert('Invalid Input', 'Please enter a valid item name and price.', [{ text: 'OK' }], '⚠️');
      return;
    }
    if (qty < 1) {
      showAlert('Invalid Quantity', 'Quantity must be at least 1.', [{ text: 'OK' }], '🔢');
      return;
    }
    groceryStore.addItem(addName.trim(), price, addCategory.trim() || 'General', qty);
    setAddName('');
    setAddPrice('');
    setAddCategory('General');
    setAddQuantity('1');
    setShowAddForm(false);
  };

  // Always render all hooks before any conditional returns
  let editForm = null;
  if (editingIndex !== null) {
    editForm = (
      <View style={styles.editBox}>
        <TextInput
          style={styles.input}
          value={'₱' + (editPrice.replace(/^₱/, ''))}
          onChangeText={text => setEditPrice(text.replace(/^₱/, ''))}
          placeholder="Edit price (₱1.99)"
          keyboardType="numeric"
          accessibilityLabel="Edit item price"
          placeholderTextColor="#999"
        />
        <TextInput style={styles.input} value={editName} onChangeText={setEditName} placeholder="Edit name (e.g., Milk)" accessibilityLabel="Edit item name" placeholderTextColor="#999" />
        <View style={styles.quantityRow}>
          <Text style={styles.quantityLabel}>Quantity:</Text>
          <View style={styles.quantityControls}>
            <TouchableOpacity style={styles.qtyBtn} onPress={() => setEditQuantity(String(Math.max(1, Number(editQuantity) - 1)))}>
              <Text style={styles.qtyBtnText}>−</Text>
            </TouchableOpacity>
            <TextInput
              style={styles.qtyInput}
              value={editQuantity}
              onChangeText={setEditQuantity}
              keyboardType="numeric"
              placeholderTextColor="#999"
            />
            <TouchableOpacity style={styles.qtyBtn} onPress={() => setEditQuantity(String(Number(editQuantity) + 1))}>
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
        <TextInput style={styles.input} value={editCategory} onChangeText={setEditCategory} placeholder="Edit category (e.g., Dairy)" accessibilityLabel="Edit item category" placeholderTextColor="#999" />
        <View style={styles.formButtons}>
          <TouchableOpacity style={styles.saveBtn} onPress={saveEdit}>
            <Text style={styles.saveBtnText}>💾 Save Changes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditingIndex(null)}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <DismissKeyboardView style={styles.container}>
      <Text style={styles.title}>Grocery List</Text>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name (e.g., bananas)"
          accessibilityLabel="Search items"
          value={query}
          onChangeText={setQuery}
          placeholderTextColor="#999"
        />
        <TextInput
          style={styles.filterInput}
          placeholder="Category (e.g., Produce)"
          accessibilityLabel="Filter by category"
          value={categoryFilter}
          onChangeText={setCategoryFilter}
          placeholderTextColor="#999"
        />
      </View>

      {editForm}

      {showAddForm && (
        <View style={styles.addBox}>
          <View style={styles.addHeader}>
            <Text style={styles.addTitle}>📝 Add New Item</Text>
            <Text style={styles.addItemNumber}>This will be item #{groceryStore.items.length + 1}</Text>
          </View>
          <TextInput
            style={styles.input}
            value={addName}
            onChangeText={(text) => {
              setAddName(text);
              setShowSuggestions(text.length > 0);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder="Item name (e.g., Bananas)"
            accessibilityLabel="Add item name"
            placeholderTextColor="#999"
          />
          
          {/* Suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <View style={styles.suggestionsBox}>
              <Text style={styles.suggestionsTitle}>
                {addName.length > 0 ? '🔍 Matching items' : '⭐ Frequently bought'}
              </Text>
              {suggestions.map((item, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.suggestionItem}
                  onPress={() => {
                    setAddName(item.name);
                    setAddPrice(String(Math.round(item.avgPrice)));
                    setAddCategory(item.category || 'General');
                    setShowSuggestions(false);
                  }}
                >
                  <View style={styles.suggestionLeft}>
                    <Text style={styles.suggestionIcon}>{getCategoryIcon(item.category)}</Text>
                    <View>
                      <Text style={styles.suggestionName}>{item.name}</Text>
                      <Text style={styles.suggestionMeta}>{item.category} • {item.count}× purchased</Text>
                    </View>
                  </View>
                  <Text style={styles.suggestionPrice}>{formatPesos(item.avgPrice)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          
          <TextInput
            style={styles.input}
            value={'₱' + (addPrice.replace(/^₱/, ''))}
            onChangeText={text => setAddPrice(text.replace(/^₱/, ''))}
            placeholder="Price (₱2.50)"
            keyboardType="numeric"
            accessibilityLabel="Add item price"
            placeholderTextColor="#999"
          />
          <View style={styles.quantityRow}>
            <Text style={styles.quantityLabel}>Quantity:</Text>
            <View style={styles.quantityControls}>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => setAddQuantity(String(Math.max(1, Number(addQuantity) - 1)))}>
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>
              <TextInput
                style={styles.qtyInput}
                value={addQuantity}
                onChangeText={setAddQuantity}
                keyboardType="numeric"
                placeholderTextColor="#999"
              />
              <TouchableOpacity style={styles.qtyBtn} onPress={() => setAddQuantity(String(Number(addQuantity) + 1))}>
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {/* Category Picker */}
          <Text style={styles.categoryPickerLabel}>Category:</Text>
          <View style={styles.categoryPicker}>
            {Object.keys(allCategories).slice(0, 8).map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryChip,
                  { backgroundColor: colorForCategory(cat) },
                  addCategory === cat && styles.categoryChipActive
                ]}
                onPress={() => setAddCategory(cat)}
              >
                <Text style={styles.categoryChipIcon}>{getCategoryIcon(cat)}</Text>
                <Text style={styles.categoryChipText}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <View style={styles.formButtons}>
            <TouchableOpacity style={styles.saveBtn} onPress={addItem}>
              <Text style={styles.saveBtnText}>➕ Add Item</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => { setShowAddForm(false); setShowSuggestions(false); }}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Summary Stats */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Items</Text>
          <Text style={styles.summaryValue}>{items.reduce((sum, it) => sum + (it.quantity || 1), 0)}</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total</Text>
          <Text style={styles.summaryValue}>{formatPesos(items.reduce((sum, it) => sum + (it.price * (it.quantity || 1)), 0))}</Text>
        </View>
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>Your list is empty</Text>
          <Text style={styles.emptyText}>Tap the + button to add your first item!</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(_, idx) => String(idx)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 80 }}
          renderItem={({ item, index }) => (
            <View style={[styles.itemCard, { borderLeftColor: colorForCategory(item.category), borderLeftWidth: 4 }]}>
              <View style={styles.itemNumber}>
                <Text style={styles.itemNumberText}>{index + 1}</Text>
              </View>
              <View style={styles.itemContent}>
                <View style={styles.itemHeader}>
                  <View style={styles.itemNameRow}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    {(item.quantity || 1) > 1 && (
                      <View style={styles.qtyBadge}>
                        <Text style={styles.qtyBadgeText}>×{item.quantity}</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.priceColumn}>
                    <Text style={styles.itemPrice}>{formatPesos(item.price * (item.quantity || 1))}</Text>
                    {(item.quantity || 1) > 1 && (
                      <Text style={styles.unitPrice}>{formatPesos(item.price)} each</Text>
                    )}
                  </View>
                </View>
                <View style={styles.itemMeta}>
                  <View style={[styles.categoryBadge, { backgroundColor: colorForCategory(item.category) }]}>
                    <Text style={styles.categoryIcon}>{getCategoryIcon(item.category)}</Text>
                    <Text style={styles.categoryText}>{item.category}</Text>
                  </View>
                </View>
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => startEdit(groceryStore.items.indexOf(item))}
                  >
                    <Text style={styles.actionText}>✏️ Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.removeBtn]}
                    onPress={() => {
                      const realIndex = groceryStore.items.indexOf(item);
                      showAlert(
                        'Remove Item',
                        `Remove "${item.name}" from your list?`,
                        [
                          { text: 'Cancel', style: 'cancel' },
                          { text: 'Remove', style: 'destructive', onPress: () => groceryStore.removeItem(realIndex) },
                        ],
                        '🗑️'
                      );
                    }}
                  >
                    <Text style={[styles.actionText, styles.removeText]}>🗑️ Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => setShowAddForm(true)}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
      <AlertComponent />
    </DismissKeyboardView>
  );

}

export default observer(ListScreen);

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: '#f8f9fa' },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 16, paddingHorizontal: 4, color: '#1a1a2e' },
  
  // Summary row
  summaryRow: { flexDirection: 'row', marginBottom: 12, paddingHorizontal: 4 },
  summaryCard: { flex: 1, backgroundColor: '#fff', padding: 12, marginHorizontal: 4, borderRadius: 12, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 } },
  summaryLabel: { fontSize: 12, color: '#666', fontWeight: '500' },
  summaryValue: { fontSize: 18, fontWeight: '700', color: '#1e90ff', marginTop: 4 },
  
  // Search
  searchRow: { flexDirection: 'row', paddingHorizontal: 4, marginBottom: 12 },
  searchInput: { flex: 1, borderWidth: 1, borderColor: '#e0e0e0', padding: 12, borderRadius: 12, marginRight: 8, backgroundColor: '#fff', fontSize: 14 },
  filterInput: { width: 120, borderWidth: 1, borderColor: '#e0e0e0', padding: 12, borderRadius: 12, backgroundColor: '#fff', fontSize: 14 },
  
  // Forms
  input: { borderWidth: 1, borderColor: '#e0e0e0', padding: 12, marginBottom: 12, borderRadius: 12, backgroundColor: '#fff', fontSize: 14 },
  editBox: { marginVertical: 12, backgroundColor: '#fff', padding: 16, borderRadius: 16, elevation: 3, shadowColor: '#000', shadowOpacity: 0.08, shadowOffset: { width: 0, height: 2 } },
  addBox: { padding: 16, backgroundColor: '#fff', borderRadius: 16, marginVertical: 8, elevation: 3, shadowColor: '#000', shadowOpacity: 0.08, shadowOffset: { width: 0, height: 2 } },
  addHeader: { marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#f0f0f0', paddingBottom: 12 },
  addTitle: { fontSize: 18, fontWeight: '700', color: '#1a1a2e' },
  addItemNumber: { fontSize: 13, color: '#1e90ff', fontWeight: '600', marginTop: 4 },
  formButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  saveBtn: { flex: 1, backgroundColor: '#1e90ff', paddingVertical: 12, borderRadius: 10, alignItems: 'center', marginRight: 8 },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  cancelBtn: { flex: 1, backgroundColor: '#f0f0f0', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  cancelBtnText: { color: '#666', fontWeight: '600', fontSize: 15 },
  
  // Suggestions
  suggestionsBox: { backgroundColor: '#f8f9fa', borderRadius: 12, padding: 12, marginBottom: 12 },
  suggestionsTitle: { fontSize: 12, fontWeight: '600', color: '#888', marginBottom: 8 },
  suggestionItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 6 },
  suggestionLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  suggestionIcon: { fontSize: 20, marginRight: 10 },
  suggestionName: { fontSize: 14, fontWeight: '600', color: '#333' },
  suggestionMeta: { fontSize: 11, color: '#888', marginTop: 2 },
  suggestionPrice: { fontSize: 14, fontWeight: '700', color: '#1e90ff' },
  
  // Category Picker
  categoryPickerLabel: { fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 8 },
  categoryPicker: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  categoryChip: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, marginRight: 8, marginBottom: 8 },
  categoryChipActive: { borderWidth: 2, borderColor: '#1e90ff' },
  categoryChipIcon: { fontSize: 14, marginRight: 4 },
  categoryChipText: { fontSize: 12, fontWeight: '600', color: '#555' },
  
  // Quantity controls
  quantityRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, backgroundColor: '#f8f9fa', padding: 12, borderRadius: 12 },
  quantityLabel: { fontSize: 15, fontWeight: '600', color: '#333' },
  quantityControls: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#1e90ff', alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { color: '#fff', fontSize: 20, fontWeight: '700', lineHeight: 22 },
  qtyInput: { width: 50, textAlign: 'center', fontSize: 18, fontWeight: '700', color: '#1a1a2e', marginHorizontal: 12 },
  
  // Empty state
  emptyBox: { padding: 40, alignItems: 'center', marginTop: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#333', marginBottom: 8 },
  emptyText: { color: '#888', fontSize: 14, textAlign: 'center' },
  
  // Item cards
  itemCard: { flexDirection: 'row', alignItems: 'stretch', marginVertical: 6, marginHorizontal: 4, backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden', elevation: 2, shadowColor: '#000', shadowOpacity: 0.04, shadowOffset: { width: 0, height: 2 } },
  itemNumber: { width: 40, backgroundColor: '#1e90ff', alignItems: 'center', justifyContent: 'center' },
  itemNumberText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  itemContent: { flex: 1, padding: 14 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  itemNameRow: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 },
  itemName: { fontSize: 16, fontWeight: '700', color: '#1a1a2e' },
  qtyBadge: { backgroundColor: '#e8f4fd', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, marginLeft: 8 },
  qtyBadgeText: { fontSize: 13, fontWeight: '700', color: '#1e90ff' },
  priceColumn: { alignItems: 'flex-end' },
  itemPrice: { fontSize: 17, fontWeight: '800', color: '#1e90ff' },
  unitPrice: { fontSize: 11, color: '#888', marginTop: 2 },
  itemMeta: { marginBottom: 10 },
  categoryBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 20 },
  categoryIcon: { fontSize: 12, marginRight: 4 },
  categoryText: { fontSize: 12, fontWeight: '600', color: '#555' },
  
  // Actions
  actions: { flexDirection: 'row', marginTop: 4 },
  actionBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8, backgroundColor: '#f0f4ff', marginRight: 8 },
  removeBtn: { backgroundColor: '#fff0f0' },
  actionText: { fontSize: 13, fontWeight: '600', color: '#1e4db7' },
  removeText: { color: '#c0392b' },
  
  // FAB
  fab: { position: 'absolute', right: 20, bottom: 28, width: 60, height: 60, borderRadius: 30, backgroundColor: '#1e90ff', alignItems: 'center', justifyContent: 'center', elevation: 6, shadowColor: '#1e90ff', shadowOpacity: 0.4, shadowOffset: { width: 0, height: 4 }, shadowRadius: 8 },
  fabText: { color: '#fff', fontSize: 32, lineHeight: 32, fontWeight: '300' },
});


