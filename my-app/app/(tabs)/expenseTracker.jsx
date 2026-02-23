import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  ScrollView,
  Alert,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import PieChart from "react-native-chart-kit/dist/PieChart";

const screenWidth = Dimensions.get("window").width;

export default function Expense() {
  const categories = ["Food", "Clothes", "Bills", "Others"];

  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [expenses, setExpenses] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const [chartData, setChartData] = useState([
    {
      name: "Food",
      amount: 0,
      color: "#e62d20",
      legendFontColor: "#555",
      legendFontSize: 14,
    },
    {
      name: "Clothes",
      amount: 0,
      color: "#27e620",
      legendFontColor: "#555",
      legendFontSize: 14,
    },
    {
      name: "Bills",
      amount: 0,
      color: "#1c6bd9",
      legendFontColor: "#555",
      legendFontSize: 14,
    },
    {
      name: "Others",
      amount: 0,
      color: "#5adbac",
      legendFontColor: "#555",
      legendFontSize: 14,
    },
  ]);

  const addExpense = () => {
    const amt = Number(amount);
    if (!name || amt <= 0) {
      Alert.alert("Error", "Enter valid name and amount");
      return;
    }

    setExpenses((prev) => [
      ...prev,
      { id: Date.now().toString(), name, category, amount: amt },
    ]);

    const updatedChart = [...chartData];
    const index = updatedChart.findIndex((c) => c.name === category);
    updatedChart[index].amount += amt;
    setChartData(updatedChart);

    setName("");
    setAmount("");
    setCategory("Food");
    setShowForm(false);
  };

  const deleteExpense = (expense) => {
    Alert.alert("Delete", "Are you sure?", [
      {
        text: "Yes",
        onPress: () => {
          setExpenses((prev) => prev.filter((e) => e.id !== expense.id));

          const updatedChart = [...chartData];
          const index = updatedChart.findIndex(
            (c) => c.name === expense.category,
          );
          updatedChart[index].amount -= expense.amount;
          setChartData(updatedChart);
        },
      },
      { text: "No" },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Expense Tracker</Text>

      <PieChart
        data={chartData}
        width={screenWidth - 20}
        height={220}
        chartConfig={{
          backgroundGradientFrom: "#fff",
          backgroundGradientTo: "#fff",
          color: () => "#000",
        }}
        accessor="amount"
        backgroundColor="transparent"
        paddingLeft="15"
        absolute
      />

      {showForm ? (
        <View style={styles.form}>
          <TextInput
            placeholder="Expense Name"
            value={name}
            onChangeText={setName}
            style={styles.input}
          />

          <TextInput
            placeholder="Amount"
            keyboardType="numeric"
            value={amount}
            onChangeText={(v) => setAmount(v.replace(/[^0-9]/g, ""))}
            style={styles.input}
          />

          <Picker
            selectedValue={category}
            onValueChange={(value) => setCategory(value)}
          >
            {categories.map((cat) => (
              <Picker.Item key={cat} label={cat} value={cat} />
            ))}
          </Picker>

          <View style={styles.row}>
            <Button title="Add" onPress={addExpense} />
            <Button title="Cancel" onPress={() => setShowForm(false)} />
          </View>
        </View>
      ) : (
        <Button title="Add Expense" onPress={() => setShowForm(true)} />
      )}

      {expenses.map((expense) => (
        <View key={expense.id} style={styles.item}>
          <Text>{expense.name}</Text>
          <Text>{expense.category}</Text>
          <Text>₹ {expense.amount}</Text>
          <Button
            title="Delete"
            color="red"
            onPress={() => deleteExpense(expense)}
          />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 10, backgroundColor: "white", marginTop: 40 },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginVertical: 8,
  },
  form: {
    backgroundColor: "#f2f2f2",
    padding: 10,
    borderRadius: 10,
    marginVertical: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#eee",
    padding: 10,
    marginVertical: 5,
    borderRadius: 8,
  },
});
