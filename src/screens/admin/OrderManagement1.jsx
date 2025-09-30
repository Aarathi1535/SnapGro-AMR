// src/screens/admin/OrderManagement1.jsx
import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  Image,
  Alert,
  Platform,
} from "react-native";
import { supabase } from "../../supabase"; // <-- adjust if your supabase file path differs

const STATUS_OPTIONS = ["All", "Pending", "Shipped", "Delivered", "Cancelled"];

export default function OrderManagement1() {
  const [orders, setOrders] = useState([]);
  const [riders, setRiders] = useState([]);
  const [orderRiders, setOrderRiders] = useState({});
  const [loading, setLoading] = useState(true);

  const [selectedFilter, setSelectedFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);

  // Rider assignment modal
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [assigningOrder, setAssigningOrder] = useState(null);
  const [selectedRiderIds, setSelectedRiderIds] = useState([]);

  // Cancel prompt modal (to collect reason)
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [cancelOrderId, setCancelOrderId] = useState(null);
  const [cancelReasonInput, setCancelReasonInput] = useState("");

  useEffect(() => {
    fetchOrders();
    fetchRiders();

    const ordersChannel = supabase
      .channel("order-status-updates")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders" },
        (payload) => {
          const updated = payload.new;
          setOrders((prev) =>
            prev.map((o) => (o.id === updated.id ? updated : o))
          );
        }
      )
      .subscribe();

    const orderRidersChannel = supabase
      .channel("order-riders-updates")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "order_riders" },
        () => {
          fetchOrderRiders();
        }
      )
      .subscribe();

    return () => {
      if (ordersChannel) supabase.removeChannel(ordersChannel);
      if (orderRidersChannel) supabase.removeChannel(orderRidersChannel);
    };
  }, []);

  useEffect(() => {
    if (orders.length > 0) fetchOrderRiders();
  }, [orders, riders]);

  async function fetchOrders() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          users ( name, phone )
        `)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("fetchOrders error:", error);
        setOrders([]);
      } else {
        // try fetch product descriptions for items (best-effort)
        const ordersWithDescriptions = await Promise.all(
          (data || []).map(async (order) => {
            if (order.items && order.items.length) {
              const productIds = [
                ...new Set(
                  order.items
                    .map((it) => it.product_id || it.id || it.productId)
                    .filter(Boolean)
                ),
              ];
              if (productIds.length) {
                const { data: products, error: prodErr } = await supabase
                  .from("products")
                  .select("id, description")
                  .in("id", productIds);
                const descMap = {};
                if (!prodErr && products) {
                  products.forEach((p) => (descMap[p.id] = p.description));
                }
                const items = order.items.map((it) => {
                  const pid = it.product_id || it.id || it.productId;
                  return {
                    ...it,
                    description: descMap[pid] || it.description || "No description",
                  };
                });
                return { ...order, items };
              }
            }
            return order;
          })
        );
        setOrders(ordersWithDescriptions);
      }
    } catch (err) {
      console.error("fetchOrders unexpected:", err);
      setOrders([]);
    }
    setLoading(false);
  }

  async function fetchRiders() {
    try {
      const { data, error } = await supabase
        .from("platform_riders")
        .select("id, name, email, is_online");
      if (!error) setRiders(data || []);
    } catch (err) {
      console.error("fetchRiders:", err);
      setRiders([]);
    }
  }

  async function fetchOrderRiders() {
    try {
      const { data, error } = await supabase
        .from("order_riders")
        .select("order_id, rider_id, cancelled_by_rider");
      if (!error && data) {
        const map = {};
        data.forEach((or) => {
          if (!map[or.order_id]) map[or.order_id] = [];
          const rider = riders.find((r) => r.id === or.rider_id);
          if (rider) map[or.order_id].push({ ...rider, cancelled_by_rider: or.cancelled_by_rider });
        });
        setOrderRiders(map);
      }
    } catch (err) {
      console.error("fetchOrderRiders:", err);
    }
  }

  const computeUnavailableRiderIds = useMemo(() => {
    const busy = new Set();
    for (const o of orders) {
      if (o.status !== "Delivered" && orderRiders[o.id]) {
        for (const r of orderRiders[o.id]) {
          if (!r.cancelled_by_rider) busy.add(r.id);
        }
      }
    }
    return busy;
  }, [orders, orderRiders]);

  // Assign riders to selected order
  async function assignOrderToRiders(order, riderIds) {
    if (!order || !riderIds.length) return;
    setAssigningOrder(order.id);
    try {
      // check existing active assignments
      const { data: existing, error: fetchErr } = await supabase
        .from("order_riders")
        .select("rider_id, cancelled_by_rider")
        .eq("order_id", order.id);

      if (fetchErr) {
        console.error("check assignments err:", fetchErr);
        setAssigningOrder(null);
        return;
      }

      const active = (existing || []).filter((r) => !r.cancelled_by_rider);
      if (active.length > 0) {
        Alert.alert("Already Assigned", "Order already has active rider(s).");
        setAssigningOrder(null);
        return;
      }

      const inserts = riderIds.map((rid) => ({
        order_id: order.id,
        rider_id: rid,
        cancelled_by_rider: false,
      }));

      const { error: insertErr } = await supabase
        .from("order_riders")
        .insert(inserts);

      if (insertErr) {
        console.error("assign insertErr:", insertErr);
        Alert.alert("Failed", "Could not assign rider(s).");
      } else {
        await fetchOrderRiders();
        setAssignModalVisible(false);
        setSelectedRiderIds([]);
      }
    } catch (err) {
      console.error("assign unexpected:", err);
      Alert.alert("Error", "Unexpected error while assigning.");
    }
    setAssigningOrder(null);
  }

  async function updateOrderStatus(orderId, newStatus) {
    try {
      const { error } = await supabase
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId);

      if (error) {
        console.error("Status update failed:", error);
        Alert.alert("Failed", "Failed to update status.");
      } else {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
      }
    } catch (err) {
      console.error("updateOrderStatus", err);
    }
  }

  async function handleOrderAction(orderId, action) {
    if (action === "Cancelled") {
      // Open cancel reason modal
      setCancelOrderId(orderId);
      setCancelReasonInput("");
      setCancelModalVisible(true);
      return;
    }
    await updateOrderStatus(orderId, action);
  }

  async function confirmCancellation() {
    if (!cancelOrderId) return;
    if (!cancelReasonInput.trim()) {
      Alert.alert("Required", "Please provide a cancellation reason.");
      return;
    }
    try {
      const { error } = await supabase
        .from("orders")
        .update({
          status: "Cancelled",
          cancellation_by: "admin",
          cancellation_reason: cancelReasonInput.trim(),
        })
        .eq("id", cancelOrderId);

      if (error) {
        console.error("cancel error:", error);
        Alert.alert("Failed", "Cancellation failed.");
      } else {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === cancelOrderId
              ? { ...o, status: "Cancelled", cancellation_by: "admin", cancellation_reason: cancelReasonInput.trim() }
              : o
          )
        );
        setCancelModalVisible(false);
        setCancelOrderId(null);
        setCancelReasonInput("");
      }
    } catch (err) {
      console.error("confirmCancellation:", err);
    }
  }

  // Filters
  const filteredOrders = useMemo(() => {
    let list = [...orders];
    if (selectedFilter !== "All") list = list.filter((o) => o.status === selectedFilter);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter((o) => (o.user_email || "").toLowerCase().includes(q));
    }
    return list;
  }, [orders, selectedFilter, searchQuery]);

  const getTotalItems = (items) => (items || []).reduce((t, i) => t + (i.quantity || 0), 0);
  const getTotalPrice = (items) => (items || []).reduce((t, i) => t + (Number(i.price || 0) * Number(i.quantity || 0)), 0);

  const getStatusText = (o) => {
    if (o.status === "Cancelled") {
      if (o.cancellation_by === "rider") return "Cancelled by Rider";
      if (o.cancellation_by === "merchant") return "Cancelled by Merchant";
      if (o.cancellation_by === "admin") return "Cancelled by Admin";
      return "Cancelled";
    }
    return o.status;
  };

  const getStatusColor = (status) => {
    if (status === "Delivered") return "green";
    if (status === "Cancelled") return "red";
    return "#1F6FEB";
  };

  const renderOrderCard = ({ item: order }) => {
    const assigned = orderRiders[order.id] || [];
    const bg = order.status === "Delivered" ? "#e6ffe6" : order.status === "Cancelled" ? "#ffe6e6" : "#f3f8ff";

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={[styles.card, { backgroundColor: bg }]}
        onPress={() => {
          setSelectedOrder(order);
          setDetailsModalVisible(true);
        }}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{order.users?.name || "N/A"}</Text>
          <Text style={styles.smallText}>{new Date(order.created_at).toLocaleString()}</Text>
        </View>

        <Text style={styles.cardText}>{order.user_email}</Text>
        <Text style={styles.cardText}>{order.users?.phone || "N/A"}</Text>

        <View style={styles.row}>
          <Text style={styles.badge}>Items: {getTotalItems(order.items || [])}</Text>
          <Text style={styles.badge}>Qty: {getTotalItems(order.items || [])}</Text>
          <Text style={[styles.statusText, { color: getStatusColor(order.status) }]}>{getStatusText(order)}</Text>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.price}>₹{getTotalPrice(order.items || []).toFixed(2)}</Text>

          <View style={{ flexDirection: "row", gap: 8 }}>
            {/* Assign */}
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => {
                setAssigningOrder(null);
                setAssignModalVisible(true);
                setAssigningOrder(order.id);
              }}
              disabled={order.status === "Delivered"}
            >
              <Text style={styles.actionBtnText}>Assign</Text>
            </TouchableOpacity>

            {/* Action dropdown simplified as buttons */}
            {order.status !== "Delivered" && order.status !== "Cancelled" ? (
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: "#ff6b6b" }]}
                onPress={() => handleOrderAction(order.id, "Cancelled")}
              >
                <Text style={styles.actionBtnText}>Cancel</Text>
              </TouchableOpacity>
            ) : null}

            {order.status === "Pending" ? (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => handleOrderAction(order.id, "Shipped")}
              >
                <Text style={styles.actionBtnText}>Ship</Text>
              </TouchableOpacity>
            ) : null}

            {order.status === "Shipped" ? (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => handleOrderAction(order.id, "Delivered")}
              >
                <Text style={styles.actionBtnText}>Mark Delivered</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* assigned riders preview */}
        <View style={{ marginTop: 8 }}>
          <Text style={{ fontSize: 13, color: "#333" }}>
            Assigned:{" "}
            {assigned.length ? assigned.map((r) => r.name + (r.cancelled_by_rider ? " (Cancelled)" : "")).join(", ") : "None"}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header filters */}
      <View style={styles.filterRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {STATUS_OPTIONS.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.filterBtn, selectedFilter === s && styles.filterBtnActive]}
              onPress={() => setSelectedFilter(s)}
            >
              <Text style={[styles.filterText, selectedFilter === s && styles.filterTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by email"
          style={styles.searchInput}
          autoCapitalize="none"
        />
      </View>

      <FlatList
        data={filteredOrders}
        keyExtractor={(o) => String(o.id)}
        renderItem={renderOrderCard}
        contentContainerStyle={{ padding: 12, paddingBottom: 180 }}
        ListEmptyComponent={
          <View style={styles.centered}>
            <Text>No orders found.</Text>
          </View>
        }
      />

      {/* Details modal */}
      <Modal visible={detailsModalVisible} animationType="slide" onRequestClose={() => setDetailsModalVisible(false)}>
        <View style={styles.modalContainer}>
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            <TouchableOpacity onPress={() => setDetailsModalVisible(false)} style={styles.modalClose}>
              <Text style={{ fontSize: 18 }}>Close ✖</Text>
            </TouchableOpacity>

            {selectedOrder ? (
              <>
                <Text style={styles.modalTitle}>Order Details</Text>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Customer</Text>
                  <Text>Name: {selectedOrder.users?.name || "N/A"}</Text>
                  <Text>Email: {selectedOrder.user_email}</Text>
                  <Text>Phone: {selectedOrder.users?.phone || "N/A"}</Text>
                  <Text>
                    Address:{" "}
                    {selectedOrder.delivery_address?.fullAddress ||
                      selectedOrder.shipping_address ||
                      selectedOrder.user_address ||
                      "N/A"}
                  </Text>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Items</Text>
                  {(selectedOrder.items || []).map((it, idx) => (
                    <View key={idx} style={styles.itemRow}>
                      {it.image_url || it.image ? (
                        <Image source={{ uri: it.image_url || it.image }} style={styles.itemImage} />
                      ) : null}
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontWeight: "600" }}>{it.product_name || it.name || "-"}</Text>
                        <Text style={{ color: "#666" }}>{it.description || "No description"}</Text>
                      </View>
                      <View style={{ alignItems: "flex-end" }}>
                        <Text>Qty: {it.quantity || 0}</Text>
                        <Text>₹{(Number(it.price || 0)).toFixed(2)}</Text>
                      </View>
                    </View>
                  ))}
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Price Breakdown</Text>
                  <Text>Subtotal: ₹{getTotalPrice(selectedOrder.items || []).toFixed(2)}</Text>
                  <Text>Discount: ₹{(Number(selectedOrder.discount_amount || 0)).toFixed(2)}</Text>
                  <Text>Tax: ₹{(Number(selectedOrder.tax_amount || 0)).toFixed(2)}</Text>
                  <Text>Delivery Fee: ₹{(Number(selectedOrder.delivery_fee || 0)).toFixed(2)}</Text>
                  <Text>Platform Fee: ₹{(Number(selectedOrder.platform_fee || 0)).toFixed(2)}</Text>
                  <Text style={{ fontWeight: "700", marginTop: 6 }}>
                    Total: ₹{(Number(selectedOrder.total_price || getTotalPrice(selectedOrder.items || []))).toFixed(2)}
                  </Text>
                </View>
              </>
            ) : (
              <ActivityIndicator />
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* Assign modal */}
      <Modal visible={assignModalVisible} animationType="slide" onRequestClose={() => setAssignModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={{ padding: 16 }}>
            <Text style={styles.modalTitle}>Assign Riders</Text>

            <ScrollView style={{ maxHeight: 380 }}>
              {riders.map((r) => {
                const assignedObj = (orderRiders[assigningOrder] || []).find((x) => x.id === r.id);
                const wasCancelled = assignedObj?.cancelled_by_rider;
                const isBusy = computeUnavailableRiderIds.has(r.id) && !assignedObj;
                const isOffline = r.is_online === false;
                const disabled = isBusy || isOffline || wasCancelled;

                const checked = selectedRiderIds.includes(r.id);
                return (
                  <TouchableOpacity
                    key={r.id}
                    style={[styles.riderRow, disabled && styles.riderRowDisabled]}
                    onPress={() => {
                      if (disabled) return;
                      setSelectedRiderIds((prev) =>
                        prev.includes(r.id) ? prev.filter((id) => id !== r.id) : [...prev, r.id]
                      );
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: "600" }}>{r.name}</Text>
                      <Text style={{ color: "#666" }}>{r.email}</Text>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <Text>{isOffline ? "Offline" : "Online"}</Text>
                      <Text>{disabled ? "Unavailable" : checked ? "Selected" : "Select"}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
              <TouchableOpacity
                style={[styles.actionBtn, { flex: 1 }]}
                onPress={() => {
                  setSelectedRiderIds([]);
                  setAssignModalVisible(false);
                }}
              >
                <Text style={styles.actionBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, { flex: 1 }]}
                onPress={() => {
                  const order = orders.find((o) => o.id === assigningOrder);
                  assignOrderToRiders(order, selectedRiderIds);
                }}
              >
                <Text style={styles.actionBtnText}>Assign</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Cancel reason modal */}
      <Modal visible={cancelModalVisible} animationType="slide" onRequestClose={() => setCancelModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={{ padding: 16 }}>
            <Text style={styles.modalTitle}>Cancellation Reason</Text>
            <TextInput
              placeholder="Enter reason"
              value={cancelReasonInput}
              onChangeText={setCancelReasonInput}
              style={[styles.searchInput, { height: 100, textAlignVertical: "top" }]}
              multiline
            />

            <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
              <TouchableOpacity
                style={[styles.actionBtn, { flex: 1 }]}
                onPress={() => {
                  setCancelModalVisible(false);
                  setCancelOrderId(null);
                }}
              >
                <Text style={styles.actionBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.actionBtn, { flex: 1 }]} onPress={confirmCancellation}>
                <Text style={styles.actionBtnText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* Styles */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },

  filterRow: { padding: 12, paddingTop: 16, borderBottomWidth: 1, borderColor: "#eee" },
  filterBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, backgroundColor: "#f0f3ff", marginRight: 8 },
  filterBtnActive: { backgroundColor: "#1F6FEB" },
  filterText: { color: "#333" },
  filterTextActive: { color: "#fff" },

  searchRow: { paddingHorizontal: 12, paddingTop: 8 },
  searchInput: { backgroundColor: "#f2f2f2", padding: 10, borderRadius: 8 },

  card: { borderRadius: 10, padding: 12, marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 6 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  cardTitle: { fontSize: 16, fontWeight: "700" },
  smallText: { fontSize: 12, color: "#666" },
  cardText: { color: "#333", marginTop: 4 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8 },
  badge: { backgroundColor: "#eef6ff", padding: 6, borderRadius: 6 },
  statusText: { fontWeight: "700" },

  cardFooter: { marginTop: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  price: { fontWeight: "700" },

  actionBtn: {
    backgroundColor: "#1F6FEB",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginLeft: 6,
  },
  actionBtnText: { color: "#fff", fontWeight: "700" },

  modalContainer: { flex: 1, backgroundColor: "#fff" },
  modalClose: { alignSelf: "flex-end", padding: 8 },
  modalTitle: { fontSize: 20, fontWeight: "800", marginBottom: 12 },
  section: { marginVertical: 8 },
  sectionTitle: { fontWeight: "700", marginBottom: 6 },
  itemRow: { flexDirection: "row", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, borderColor: "#eee" },
  itemImage: { width: 52, height: 52, marginRight: 10, borderRadius: 6, backgroundColor: "#f2f2f2" },

  riderRow: { paddingVertical: 12, borderBottomWidth: 1, borderColor: "#eee", flexDirection: "row", alignItems: "center" },
  riderRowDisabled: { opacity: 0.45 },
});
