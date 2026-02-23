import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";

import * as Clipboard from "expo-clipboard";
import * as SecureStore from "expo-secure-store";
import { FontAwesome } from "@expo/vector-icons";

export default function PasswordManager() {
  const [website, setWebsite] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [passwords, setPasswords] = useState([]);
  const [searchText, setSearchText] = useState("");

  const [editing, setEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  const [copied, setCopied] = useState(false);

  /* -------------------------------------------------- */
  /* Helpers */
  /* -------------------------------------------------- */

  // Generate SAFE key (only allowed chars)
  const generateId = () => `pwd_${Date.now()}`;

  const resetForm = () => {
    setWebsite("");
    setUsername("");
    setPassword("");
    setEditing(false);
    setEditId(null);
  };

  /* -------------------------------------------------- */
  /* Save Password (OS-level encrypted) */
  /* -------------------------------------------------- */
  const savePassword = async () => {
    if (!website || !username || !password) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    const id = editing && editId ? editId : generateId();

    await SecureStore.setItemAsync(id, JSON.stringify({ password }));

    if (editing) {
      setPasswords((prev) =>
        prev.map((item) => (item.id === id ? { id, website, username } : item)),
      );
    } else {
      setPasswords([...passwords, { id, website, username }]);
    }

    resetForm();
  };

  /* -------------------------------------------------- */
  /* Edit Password */
  /* -------------------------------------------------- */
  const editPassword = async (item) => {
    const stored = await SecureStore.getItemAsync(item.id);
    if (!stored) return;

    const parsed = JSON.parse(stored);

    setWebsite(item.website);
    setUsername(item.username);
    setPassword(parsed.password);

    setEditing(true);
    setEditId(item.id);
  };

  /* -------------------------------------------------- */
  /* Delete Password */
  /* -------------------------------------------------- */
  const deletePassword = async (id) => {
    await SecureStore.deleteItemAsync(id);
    setPasswords(passwords.filter((item) => item.id !== id));
  };

  /* -------------------------------------------------- */
  /* Copy Password */
  /* -------------------------------------------------- */
  const copyPassword = async (id) => {
    const stored = await SecureStore.getItemAsync(id);
    if (!stored) return;

    const parsed = JSON.parse(stored);
    await Clipboard.setStringAsync(parsed.password);

    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  /* -------------------------------------------------- */
  /* Filter */
  /* -------------------------------------------------- */
  const filteredPasswords = passwords.filter(
    (item) =>
      item.website.toLowerCase().includes(searchText.toLowerCase()) ||
      item.username.toLowerCase().includes(searchText.toLowerCase()),
  );

  /* -------------------------------------------------- */
  /* UI */
  /* -------------------------------------------------- */
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Password Manager</Text>

      <Text style={styles.subHeading}>
        Your Passwords {copied && "(Copied!)"}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Search by website or username"
        value={searchText}
        onChangeText={setSearchText}
      />

      {filteredPasswords.length === 0 ? (
        <Text style={styles.noData}>No passwords saved</Text>
      ) : (
        filteredPasswords.map((item) => (
          <View key={item.id} style={styles.card}>
            <Text style={styles.label}>Website: {item.website}</Text>
            <Text style={styles.label}>Username: {item.username}</Text>
            <Text style={styles.label}>Password: ********</Text>

            <View style={styles.actions}>
              <TouchableOpacity onPress={() => copyPassword(item.id)}>
                <FontAwesome name="copy" size={20} />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => editPassword(item)}>
                <FontAwesome name="edit" size={20} />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => deletePassword(item.id)}>
                <FontAwesome name="trash" size={20} color="red" />
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}

      <Text style={styles.subHeading}>
        {editing ? "Edit Password" : "Add Password"}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Website"
        value={website}
        onChangeText={setWebsite}
      />

      <TextInput
        style={styles.input}
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.button} onPress={savePassword}>
        <Text style={styles.buttonText}>
          {editing ? "Update Password" : "Save Password"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

/* -------------------------------------------------- */
/* Styles */
/* -------------------------------------------------- */
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "gray" },
  heading: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
    marginTop: 40,
  },
  subHeading: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
    backgroundColor: "white",
  },
  noData: {
    fontStyle: "italic",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  button: {
    backgroundColor: "green",
    padding: 15,
    borderRadius: 10,
  },
  buttonText: {
    color: "white",
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
  },
});
