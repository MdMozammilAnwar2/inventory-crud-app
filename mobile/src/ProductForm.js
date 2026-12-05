import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors } from './theme';

function Field({ label, style, ...props }) {
  return (
    <View style={[styles.field, style]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor="#A0A7B8" {...props} />
    </View>
  );
}

export default function ProductForm({ visible, initial, onSave, onClose }) {
  const [form, setForm] = useState(() => toForm(initial));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  async function submit() {
    setError('');
    if (!form.name.trim() || !form.sku.trim()) {
      setError('Name and SKU are required.');
      return;
    }
    if (form.expiryDate && !/^\d{4}-\d{2}-\d{2}$/.test(form.expiryDate.trim())) {
      setError('Expiry date must look like 2027-06-30 (YYYY-MM-DD).');
      return;
    }
    setSaving(true);
    try {
      await onSave({
        name: form.name.trim(),
        sku: form.sku.trim(),
        category: form.category.trim(),
        quantity: Number(form.quantity || 0),
        price: Number(form.price || 0),
        expiryDate: form.expiryDate.trim(),
        description: form.description.trim(),
      });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
          <Text style={styles.title}>{initial ? 'Edit product' : 'Add product'}</Text>
          <Pressable onPress={submit} disabled={saving} hitSlop={12}>
            {saving ? <ActivityIndicator color={colors.primary} /> : <Text style={styles.save}>Save</Text>}
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Field label="Name *" value={form.name} onChangeText={set('name')} placeholder="e.g. Minoxidil 5%" />
          <Field label="SKU *" value={form.sku} onChangeText={set('sku')} autoCapitalize="characters" placeholder="e.g. MNX-5" />
          <Field label="Category" value={form.category} onChangeText={set('category')} placeholder="e.g. Topical" />
          <View style={styles.row}>
            <Field style={styles.half} label="Quantity *" value={form.quantity} onChangeText={set('quantity')} keyboardType="number-pad" />
            <Field style={styles.half} label="Price (₹) *" value={form.price} onChangeText={set('price')} keyboardType="decimal-pad" />
          </View>
          <Field label="Expiry date (YYYY-MM-DD)" value={form.expiryDate} onChangeText={set('expiryDate')} placeholder="2027-06-30" keyboardType="numbers-and-punctuation" />
          <Field label="Description" value={form.description} onChangeText={set('description')} multiline style={{ minHeight: 100 }} />

          <Pressable style={[styles.button, saving && { opacity: 0.6 }]} onPress={submit} disabled={saving}>
            <Text style={styles.buttonText}>{saving ? 'Saving…' : initial ? 'Save changes' : 'Add product'}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function toForm(p) {
  return {
    name: p?.name ?? '',
    sku: p?.sku ?? '',
    category: p?.category ?? '',
    quantity: p ? String(p.quantity) : '0',
    price: p ? String(p.price) : '0',
    expiryDate: p?.expiryDate ?? '',
    description: p?.description ?? '',
  };
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 48,
    paddingHorizontal: 18,
    paddingBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.card,
  },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  cancel: { fontSize: 16, color: colors.muted },
  save: { fontSize: 16, fontWeight: '700', color: colors.primary },
  body: { padding: 18, backgroundColor: colors.bg, flexGrow: 1 },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 6 },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 16,
    color: colors.text,
    textAlignVertical: 'top',
  },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  error: { backgroundColor: colors.dangerBg, color: colors.danger, padding: 12, borderRadius: 10, marginBottom: 14 },
  button: { backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 8, marginBottom: 30 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
