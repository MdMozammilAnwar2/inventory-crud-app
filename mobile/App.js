import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { listProducts, createProduct, updateProduct, deleteProduct } from './src/api';
import ProductForm from './src/ProductForm';
import { colors, LOW_STOCK, formatINR, expiryStatus } from './src/theme';

function Badge({ label, color, bg }) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

function ProductCard({ item, onEdit, onDelete }) {
  const exp = expiryStatus(item.expiryDate);
  const low = item.quantity < LOW_STOCK;
  return (
    <Pressable style={styles.card} onPress={() => onEdit(item)}>
      <View style={styles.cardTop}>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.meta}>
            {item.sku}
            {item.category ? `  ·  ${item.category}` : ''}
          </Text>
        </View>
        <Text style={styles.price}>{formatINR(item.price)}</Text>
      </View>

      {item.description ? <Text style={styles.desc} numberOfLines={2}>{item.description}</Text> : null}

      <View style={styles.cardBottom}>
        <View style={styles.badges}>
          <Text style={styles.qty}>Qty {item.quantity}</Text>
          {low && <Badge label="Low stock" color={colors.warn} bg={colors.warnBg} />}
          {item.expiryDate ? <Text style={styles.meta}>Exp {item.expiryDate}</Text> : null}
          {exp && <Badge label={exp.label} color={exp.color} bg={exp.bg} />}
        </View>
        <View style={styles.actions}>
          <Pressable style={styles.smallBtn} onPress={() => onEdit(item)} hitSlop={6}>
            <Text style={styles.smallBtnText}>Edit</Text>
          </Pressable>
          <Pressable style={[styles.smallBtn, styles.deleteBtn]} onPress={() => onDelete(item)} hitSlop={6}>
            <Text style={[styles.smallBtnText, { color: colors.danger }]}>Delete</Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, product = edit

  const load = useCallback(async (q, isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      setProducts(await listProducts(q));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
  }, [search, load]);

  const stats = useMemo(
    () => ({
      count: products.length,
      units: products.reduce((s, p) => s + p.quantity, 0),
      value: products.reduce((s, p) => s + p.quantity * p.price, 0),
      low: products.filter((p) => p.quantity < LOW_STOCK).length,
    }),
    [products]
  );

  async function handleSave(data) {
    if (editing?.id) await updateProduct(editing.id, data);
    else await createProduct(data);
    setEditing(null);
    load(search);
  }

  function handleDelete(p) {
    Alert.alert('Delete product', `Delete "${p.name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteProduct(p.id);
            load(search);
          } catch (err) {
            Alert.alert('Could not delete', err.message);
          }
        },
      },
    ]);
  }

  const header = (
    <View>
      <View style={styles.stats}>
        <View style={styles.stat}><Text style={styles.statLabel}>Products</Text><Text style={styles.statValue}>{stats.count}</Text></View>
        <View style={styles.stat}><Text style={styles.statLabel}>Units</Text><Text style={styles.statValue}>{stats.units}</Text></View>
      </View>
      <View style={styles.stats}>
        <View style={styles.stat}><Text style={styles.statLabel}>Stock value</Text><Text style={styles.statValueSm}>{formatINR(stats.value)}</Text></View>
        <View style={styles.stat}><Text style={styles.statLabel}>Low stock</Text><Text style={[styles.statValue, stats.low > 0 && { color: colors.warn }]}>{stats.low}</Text></View>
      </View>
      <TextInput
        style={styles.search}
        placeholder="Search name, SKU or category…"
        placeholderTextColor="#A0A7B8"
        value={search}
        onChangeText={setSearch}
        autoCorrect={false}
        clearButtonMode="while-editing"
      />
      {error ? (
        <Pressable style={styles.error} onPress={() => load(search)}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.errorRetry}>Tap to retry</Text>
        </Pressable>
      ) : null}
    </View>
  );

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={styles.topBar}>
        <Text style={styles.appTitle}>📦 Inventory Manager</Text>
        <Text style={styles.appSub}>Connected to your AWS API</Text>
      </View>

      <FlatList
        data={products}
        keyExtractor={(p) => String(p.id)}
        ListHeaderComponent={header}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <ProductCard item={item} onEdit={setEditing} onDelete={handleDelete} />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(search, true)} colors={[colors.primary]} />}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={{ marginTop: 40 }} size="large" color={colors.primary} />
          ) : !error ? (
            <Text style={styles.empty}>{search ? 'No products match your search.' : 'No products yet.\nTap + to add your first one.'}</Text>
          ) : null
        }
      />

      <Pressable style={styles.fab} onPress={() => setEditing({})}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>

      {editing && (
        <ProductForm
          visible
          initial={editing.id ? editing : null}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  topBar: { backgroundColor: colors.primary, paddingTop: 52, paddingBottom: 18, paddingHorizontal: 18 },
  appTitle: { color: '#fff', fontSize: 22, fontWeight: '800' },
  appSub: { color: '#DCE6FD', fontSize: 13, marginTop: 2 },
  list: { padding: 14, paddingBottom: 100 },
  stats: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: colors.border },
  statLabel: { color: colors.muted, fontSize: 12 },
  statValue: { color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 2 },
  statValueSm: { color: colors.text, fontSize: 17, fontWeight: '800', marginTop: 5 },
  search: { backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: colors.text, marginBottom: 12, marginTop: 4 },
  error: { backgroundColor: colors.dangerBg, borderRadius: 12, padding: 12, marginBottom: 12 },
  errorText: { color: colors.danger, fontWeight: '600' },
  errorRetry: { color: colors.danger, fontSize: 12, marginTop: 4 },
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.border },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12.5, color: colors.muted, marginTop: 2 },
  price: { fontSize: 16, fontWeight: '700', color: colors.text },
  desc: { fontSize: 13, color: colors.muted, marginTop: 8 },
  cardBottom: { marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  badges: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, flex: 1 },
  qty: { fontSize: 13, fontWeight: '700', color: colors.text },
  badge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 6 },
  smallBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  deleteBtn: { borderColor: '#F3C7C7' },
  smallBtnText: { fontSize: 13, fontWeight: '600', color: colors.text },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40, fontSize: 15, lineHeight: 22 },
  fab: { position: 'absolute', right: 20, bottom: 30, width: 60, height: 60, borderRadius: 30, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  fabText: { color: '#fff', fontSize: 32, fontWeight: '400', marginTop: -2 },
});
