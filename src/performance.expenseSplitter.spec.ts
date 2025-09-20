import { splitExpenses } from "./expenseSplitter";

describe("test de performance", () => {
  it("performance con 1000 usuarios", () => {
    const users = Array.from({ length: 1000 }, (_, i) => `User${i}`);
    const expenses = users.slice(0, 100).map((u) => ({ user: u, amount: 100 }));
    const start = Date.now();
    splitExpenses(users, expenses);
    const elapsed = Date.now() - start;
    expect(elapsed).toBeLessThan(50); // milisegundos
  });

  it("performance con 10k usuarios y 5k gastos", () => {
    const users = Array.from({ length: 10000 }, (_, i) => `User${i}`);
    const expenses = Array.from({ length: 5000 }, (_, i) => ({
      user: `User${i}`,
      amount: 100 + (i % 10), // gastos variados
    }));

    const start = Date.now();
    const result = splitExpenses(users, expenses);
    const elapsed = Date.now() - start;

    console.log(
      `Tiempo de ejecución con 10k usuarios / 5k gastos: ${elapsed} ms, transferencias: ${result.length}`
    );

    // Aseguramos que termina en un tiempo razonable (ajustá según tu máquina)
    expect(elapsed).toBeLessThan(60);
  });

  it("exactitud alta con decimales", () => {
    const users = ["Ana", "Luis", "Carla", "Pedro"];
    const expenses = [
      { user: "Ana", amount: 33.33 },
      { user: "Luis", amount: 33.33 },
      { user: "Carla", amount: 33.34 },
      // Pedro no gasta nada
    ];

    const result = splitExpenses(users, expenses);

    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const fairShare = total / users.length;

    const balances: Record<string, number> = {};
    users.forEach((u) => (balances[u] = 0));
    expenses.forEach((e) => (balances[e.user] -= e.amount));
    result.forEach((t) => {
      balances[t.from] -= t.amount;
      balances[t.to] += t.amount;
    });

    for (const u of users) {
      expect(balances[u]).toBeCloseTo(-fairShare, 10);
    }
  });
});
