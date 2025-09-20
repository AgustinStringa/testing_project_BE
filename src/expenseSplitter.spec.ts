import { splitExpenses } from "./expenseSplitter";

describe("splitExpenses", () => {
  it("debe repartir gastos simples entre dos personas", () => {
    const users = ["Ana", "Luis"];
    const expenses = [{ user: "Ana", amount: 100 }];
    const result = splitExpenses(users, expenses);
    expect(result).toEqual([{ from: "Luis", to: "Ana", amount: 50 }]);
  });

  it("debe equilibrar cuando todos gastaron igual", () => {
    const users = ["Ana", "Luis", "Carla"];
    const expenses = [
      { user: "Ana", amount: 30 },
      { user: "Luis", amount: 30 },
      { user: "Carla", amount: 30 },
    ];
    const result = splitExpenses(users, expenses);
    expect(result).toEqual([]); // nadie debe nada
  });

  it("caso con varios deudores y un acreedor", () => {
    const users = ["Ana", "Luis", "Carla"];
    const expenses = [{ user: "Ana", amount: 90 }];
    const result = splitExpenses(users, expenses);
    // Cada uno debe aportar 30, Ana ya pagó todo
    expect(result).toContainEqual({ from: "Luis", to: "Ana", amount: 30 });
    expect(result).toContainEqual({ from: "Carla", to: "Ana", amount: 30 });
  });

  it("caso con gastos negativos", () => {
    const users = ["Tomás", "Santino", "Aldo"];
    const expenses = [{ user: "Aldo", amount: -125 }];
    const result = splitExpenses(users, expenses);

    expect(result).toContainEqual({ from: "Tomás", to: "Aldo", amount: 0 });
    expect(result).toContainEqual({ from: "Santino", to: "Aldo", amount: 0 });
  });

  it("caso con gastos realizados por personas 'no registradas'", () => {
    const users = ["Belén", "Karina"];
    const expenses = [
      { user: "Aldo", amount: 1000 },
      { user: "Mariano", amount: 1000 },
    ];
    const result = splitExpenses(users, expenses);

    const belenPaga = result.some(
      (t) =>
        t.from === "Belén" &&
        (t.to === "Aldo" || t.to === "Mariano") &&
        t.amount === 500
    );
    const karinaPaga = result.some(
      (t) =>
        t.from === "Karina" &&
        (t.to === "Aldo" || t.to === "Mariano") &&
        t.amount === 500
    );

    expect(belenPaga).toBe(true);
    expect(karinaPaga).toBe(true);
  });

  it("caso con varios deudores y dos acreedores (verificación de saldos netos)", () => {
    const users = ["Ana", "Luis", "Carla", "Pedro", "Marta"];
    const expenses = [
      { user: "Ana", amount: 300 }, // acreedora
      { user: "Marta", amount: 200 }, // acreedora
      // Luis, Carla y Pedro no gastaron nada => deudores
    ];

    const transfers = splitExpenses(users, expenses);

    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const fairShare = total / users.length;

    // Calcular saldo final de cada usuario:
    const balances: Record<string, number> = {};

    users.forEach((u) => (balances[u] = 0));

    // Sumar lo que pagó cada uno (los gastos)
    expenses.forEach((e) => (balances[e.user] -= e.amount));

    // Aplicar transferencias
    transfers.forEach((t) => {
      balances[t.from] -= t.amount;
      balances[t.to] += t.amount;
    });
    // Verificar que todos gastan la misma cantidad (con tolerancia por decimales)

    for (const u of users) {
      expect(balances[u]).toBeCloseTo(-fairShare, 5);
    }
  });
});
