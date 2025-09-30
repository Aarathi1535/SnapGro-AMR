// screens/CreateUserPage.jsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { supabase } from '../../supabase';

const CreateUserPage = () => {
  const navigation = useNavigation();

  const [form, setForm] = useState({
    unique_id: "",
    password: "",
    name: "",
    email: "",
    role: "merchant",
    location: "",
  });

  const handleChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    const { unique_id, password, name, email, role, location } = form;

    if (!unique_id || !password || !name || !email || !role) {
      Alert.alert("Error", "Please fill in all required fields.");
      return;
    }

    if ((role === "merchant" || role === "rider") && !location) {
      Alert.alert("Error", "Location is required for merchants and riders.");
      return;
    }

    const { error } = await supabase.from("platform_users").insert([
      {
        unique_id,
        password,
        name,
        email,
        role,
        location: role === "admin" ? null : location,
      },
    ]);

    if (error) {
      Alert.alert("Error", "Error creating user: " + error.message);
    } else {
      Alert.alert("Success", "User created successfully!");
      setForm({
        unique_id: "",
        password: "",
        name: "",
        email: "",
        role: "merchant",
        location: "",
      });
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Back Button */}
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.heading}>Create New User</Text>

      <TextInput
        style={styles.input}
        placeholder="Unique ID"
        value={form.unique_id}
        onChangeText={(text) => handleChange("unique_id", text)}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={form.password}
        onChangeText={(text) => handleChange("password", text)}
      />
      <TextInput
        style={styles.input}
        placeholder="Name"
        value={form.name}
        onChangeText={(text) => handleChange("name", text)}
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        keyboardType="email-address"
        value={form.email}
        onChangeText={(text) => handleChange("email", text)}
      />

      {/* Role Selection */}
      <View style={styles.roleContainer}>
        {["merchant", "rider", "admin"].map((role) => (
          <TouchableOpacity
            key={role}
            style={[
              styles.roleBtn,
              form.role === role && styles.selectedRoleBtn,
            ]}
            onPress={() => handleChange("role", role)}
          >
            <Text
              style={[
                styles.roleText,
                form.role === role && styles.selectedRoleText,
              ]}
            >
              {role}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {(form.role === "merchant" || form.role === "rider") && (
        <TextInput
          style={styles.input}
          placeholder="Location"
          value={form.location}
          onChangeText={(text) => handleChange("location", text)}
        />
      )}

      <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
        <Text style={styles.submitText}>Create User</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default CreateUserPage;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  backBtn: {
    marginBottom: 15,
  },
  backText: {
    fontSize: 16,
    color: "#007bff",
  },
  heading: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },
  roleContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 15,
  },
  roleBtn: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
  },
  selectedRoleBtn: {
    backgroundColor: "#007bff",
    borderColor: "#007bff",
  },
  roleText: {
    color: "#333",
  },
  selectedRoleText: {
    color: "#fff",
    fontWeight: "bold",
  },
  submitBtn: {
    backgroundColor: "#28a745",
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  submitText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
