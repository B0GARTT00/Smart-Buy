import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal } from 'react-native';
import { historyStore } from './HistoryStore';
import { useCustomAlert } from './CustomAlert';

const AVAILABLE_ICONS = [
  '📦', '🥬', '🥛', '🥩', '🍞', '🧊', '🥤', '🍪',
  '🍎', '🍌', '🥚', '🧀', '🍗', '🍕', '🍔', '🌮',
  '🍜', '🍣', '🥗', '🍰', '☕', '🍺', '🧹', '🧴',
  '💊', '🧸', '📱', '🎮', '👕', '🛍️', '🏠', '🚗'
];

const AVAILABLE_COLORS = [
  '#e8f4fd', '#e8f5e9', '#fff8e1', '#ffebee',
  '#fff3e0', '#e3f2fd', '#f3e5f5', '#fce4ec',
  '#f0f4c3', '#b2dfdb', '#ffccbc', '#d7ccc8',
  '#cfd8dc', '#dcedc8', '#f8bbd9', '#c5cae9'
];

function CategoriesScreen() {
  const { showAlert, AlertComponent } = useCustomAlert();
  const [modalVisible, setModalVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [newName, setNewName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('📦');
  const [selectedColor, setSelectedColor] = useState('#e8f4fd');

  const allCategories = historyStore.getAllCategories();
  const categoryNames = Object.keys(allCategories);

  const openAddModal = () => {
    setEditMode(false);
    setEditingCategory(null);
    setNewName('');
    setSelectedIcon('📦');
    setSelectedColor('#e8f4fd');
    setModalVisible(true);
  };

  const openEditModal = (name) => {
    const cat = allCategories[name];
    setEditMode(true);
    setEditingCategory(name);
    setNewName(name);
    setSelectedIcon(cat.icon);
    setSelectedColor(cat.color);
    setModalVisible(true);
  };

  const handleSave = () => {
    if (!newName.trim()) {
      showAlert('Invalid Name', 'Please enter a category name.', [{ text: 'OK' }], '⚠️');
      return;
    }

    if (editMode && editingCategory) {
      // Update existing custom category
      if (historyStore.isCustomCategory(editingCategory)) {
        if (editingCategory !== newName.trim()) {
          // Name changed - need to delete old and add new
          historyStore.deleteCategory(editingCategory);
          historyStore.addCategory(newName.trim(), selectedIcon, selectedColor);
        } else {
          historyStore.updateCategory(editingCategory, selectedIcon, selectedColor);
        }
      }
    } else {
      // Check if category already exists
      if (categoryNames.includes(newName.trim())) {
        showAlert('Already Exists', 'A category with this name already exists.', [{ text: 'OK' }], '⚠️');
        return;
      }
      historyStore.addCategory(newName.trim(), selectedIcon, selectedColor);
    }
    
    setModalVisible(false);
  };

  const handleDelete = (name) => {
    if (!historyStore.isCustomCategory(name)) {
      showAlert('Cannot Delete', 'Default categories cannot be deleted.', [{ text: 'OK' }], '🔒');
      return;
    }

    showAlert(
      'Delete Category',
      `Delete "${name}" category? Items using this category will be moved to General.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => historyStore.deleteCategory(name) }
      ],
      '🗑️'
    );
  };

  return (
    <View style={styles.wrapper}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <View style={styles.headerSection}>
          <Text style={styles.header}>🏷️ Categories</Text>
          <Text style={styles.subheader}>Manage your item categories</Text>
        </View>

        {/* Categories List */}
        <View style={styles.categoriesList}>
          <Text style={styles.sectionTitle}>📁 Default Categories</Text>
          {categoryNames
            .filter(name => !historyStore.isCustomCategory(name))
            .map((name) => {
              const cat = allCategories[name];
              return (
                <View key={name} style={[styles.categoryRow, { backgroundColor: cat.color }]}>
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryIcon}>{cat.icon}</Text>
                    <Text style={styles.categoryName}>{name}</Text>
                  </View>
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultBadgeText}>Default</Text>
                  </View>
                </View>
              );
            })}

          {Object.keys(historyStore.customCategories).length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { marginTop: 20 }]}>✨ Custom Categories</Text>
              {categoryNames
                .filter(name => historyStore.isCustomCategory(name))
                .map((name) => {
                  const cat = allCategories[name];
                  return (
                    <View key={name} style={[styles.categoryRow, { backgroundColor: cat.color }]}>
                      <View style={styles.categoryInfo}>
                        <Text style={styles.categoryIcon}>{cat.icon}</Text>
                        <Text style={styles.categoryName}>{name}</Text>
                      </View>
                      <View style={styles.categoryActions}>
                        <TouchableOpacity style={styles.actionBtn} onPress={() => openEditModal(name)}>
                          <Text style={styles.actionBtnText}>✏️</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={() => handleDelete(name)}>
                          <Text style={styles.actionBtnText}>🗑️</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
            </>
          )}
        </View>
      </ScrollView>

      {/* Floating Add Button */}
      <TouchableOpacity style={styles.fab} onPress={openAddModal}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      {/* Add/Edit Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>
                {editMode ? '✏️ Edit Category' : '➕ New Category'}
              </Text>

              {/* Name Input */}
              <Text style={styles.inputLabel}>Category Name</Text>
              <TextInput
                style={styles.input}
                value={newName}
                onChangeText={setNewName}
                placeholder="e.g., Household"
                placeholderTextColor="#aaa"
                editable={!editMode || historyStore.isCustomCategory(editingCategory)}
              />

              {/* Icon Picker */}
              <Text style={styles.inputLabel}>Choose Icon</Text>
              <View style={styles.pickerGrid}>
                {AVAILABLE_ICONS.map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    style={[
                      styles.pickerItem,
                      selectedIcon === icon && styles.pickerItemSelected
                    ]}
                    onPress={() => setSelectedIcon(icon)}
                  >
                    <Text style={styles.pickerIcon}>{icon}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Color Picker */}
              <Text style={styles.inputLabel}>Choose Color</Text>
              <View style={styles.pickerGrid}>
                {AVAILABLE_COLORS.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorItem,
                      { backgroundColor: color },
                      selectedColor === color && styles.colorItemSelected
                    ]}
                    onPress={() => setSelectedColor(color)}
                  />
                ))}
              </View>

              {/* Preview */}
              <Text style={styles.inputLabel}>Preview</Text>
              <View style={[styles.previewCard, { backgroundColor: selectedColor }]}>
                <Text style={styles.previewIcon}>{selectedIcon}</Text>
                <Text style={styles.previewName}>{newName || 'Category Name'}</Text>
              </View>

              {/* Buttons */}
              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                  <Text style={styles.saveButtonText}>{editMode ? 'Update' : 'Create'}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <AlertComponent />
    </View>
  );
}

export default observer(CategoriesScreen);

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#f8f9fa' },
  container: { flex: 1 },
  
  // Header
  headerSection: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  header: { fontSize: 24, fontWeight: '800', color: '#1a1a2e' },
  subheader: { fontSize: 14, color: '#888', marginTop: 4 },
  
  // FAB
  fab: { position: 'absolute', right: 20, bottom: 28, width: 60, height: 60, borderRadius: 30, backgroundColor: '#1e90ff', alignItems: 'center', justifyContent: 'center', elevation: 6, shadowColor: '#1e90ff', shadowOpacity: 0.4, shadowOffset: { width: 0, height: 4 }, shadowRadius: 8 },
  fabText: { color: '#fff', fontSize: 32, lineHeight: 32, fontWeight: '300' },
  
  // Categories List
  categoriesList: { paddingHorizontal: 16, marginBottom: 24 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#888', marginBottom: 12, textTransform: 'uppercase' },
  categoryRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    padding: 16, 
    borderRadius: 12, 
    marginBottom: 8 
  },
  categoryInfo: { flexDirection: 'row', alignItems: 'center' },
  categoryIcon: { fontSize: 24, marginRight: 12 },
  categoryName: { fontSize: 16, fontWeight: '600', color: '#333' },
  defaultBadge: { 
    backgroundColor: 'rgba(0,0,0,0.08)', 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 8 
  },
  defaultBadgeText: { fontSize: 11, color: '#666', fontWeight: '600' },
  categoryActions: { flexDirection: 'row' },
  actionBtn: { 
    width: 36, 
    height: 36, 
    borderRadius: 18, 
    backgroundColor: 'rgba(255,255,255,0.8)', 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginLeft: 8 
  },
  deleteBtn: { backgroundColor: 'rgba(255,200,200,0.8)' },
  actionBtnText: { fontSize: 16 },
  
  // Modal
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'flex-end' 
  },
  modalContent: { 
    backgroundColor: '#fff', 
    borderTopLeftRadius: 24, 
    borderTopRightRadius: 24, 
    padding: 24,
    maxHeight: '85%',
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#1a1a2e', marginBottom: 20, textAlign: 'center' },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 8, marginTop: 16 },
  input: { 
    backgroundColor: '#f8f9fa', 
    borderWidth: 1, 
    borderColor: '#e0e0e0', 
    padding: 14, 
    borderRadius: 12, 
    fontSize: 16 
  },
  
  // Picker
  pickerGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  pickerItem: { 
    width: 44, 
    height: 44, 
    borderRadius: 12, 
    alignItems: 'center', 
    justifyContent: 'center', 
    margin: 4,
    backgroundColor: '#f8f9fa',
  },
  pickerItemSelected: { backgroundColor: '#e3f2fd', borderWidth: 2, borderColor: '#1e90ff' },
  pickerIcon: { fontSize: 24 },
  colorItem: { 
    width: 44, 
    height: 44, 
    borderRadius: 22, 
    margin: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorItemSelected: { borderColor: '#1e90ff', borderWidth: 3 },
  
  // Preview
  previewCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 16, 
    borderRadius: 12, 
    marginTop: 8 
  },
  previewIcon: { fontSize: 24, marginRight: 12 },
  previewName: { fontSize: 16, fontWeight: '600', color: '#333' },
  
  // Modal Buttons
  modalButtons: { flexDirection: 'row', marginTop: 24 },
  cancelButton: { 
    flex: 1, 
    padding: 16, 
    backgroundColor: '#f0f0f0', 
    borderRadius: 12, 
    alignItems: 'center', 
    marginRight: 8 
  },
  cancelButtonText: { color: '#666', fontWeight: '600', fontSize: 16 },
  saveButton: { 
    flex: 1, 
    padding: 16, 
    backgroundColor: '#1e90ff', 
    borderRadius: 12, 
    alignItems: 'center', 
    marginLeft: 8 
  },
  saveButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
