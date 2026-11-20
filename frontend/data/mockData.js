
export const mockProducts = [
  {
    _id: "690000000000000000000001",
    productName: "Ampalaya",
    productDescription: "Fresh locally grown ampalaya",
    productType: 1,
    price: 90,
    unit: "kg",
    productQuantity: 20
  },
  {
    _id: "690000000000000000000002",
    productName: "Eggplant",
    productDescription: "Fresh locally grown eggplant",
    productType: 1,
    price: 80,
    unit: "kg",
    productQuantity: 15
  },
  {
    _id: "690000000000000000000003",
    productName: "Free-range Eggs",
    productDescription: "Fresh free-range chicken eggs",
    productType: 2,
    price: 285,
    unit: "tray",
    productQuantity: 10
  },
  {
    _id: "690000000000000000000004",
    productName: "Kamote",
    productDescription: "Fresh locally harvested sweet potato",
    productType: 1,
    price: 55,
    unit: "kg",
    productQuantity: 25
  }
];

export const mockOrders = [
  {
    _id: "690000000000000000000101",
    productId: "690000000000000000000003",
    orderQuantity: 1,
    orderStatus: 0,
    priceAtOrder: 285,
    email: "juan@email.com",
    dateOrdered: "2026-11-19",
    time: "09:30 AM"
  },
  {
    _id: "690000000000000000000102",
    productId: "690000000000000000000002",
    orderQuantity: 3,
    orderStatus: 1,
    priceAtOrder: 80,
    email: "maria@email.com",
    dateOrdered: "2026-11-18",
    time: "10:15 AM"
  },
  {
    _id: "690000000000000000000103",
    productId: "690000000000000000000004",
    orderQuantity: 2,
    orderStatus: 2,
    priceAtOrder: 55,
    email: "juan@email.com",
    dateOrdered: "2026-11-17",
    time: "02:00 PM"
  }
];

export const mockUsers = [
  {
    _id: "690000000000000000000201",
    firstName: "Juan",
    middleName: "Santos",
    lastName: "Dela Cruz",
    userType: "customer",
    email: "juan@email.com"
  },
  {
    _id: "690000000000000000000202",
    firstName: "Maria",
    middleName: "Reyes",
    lastName: "Garcia",
    userType: "customer",
    email: "maria@email.com"
  },
  {
    _id: "690000000000000000000203",
    firstName: "Pedro",
    lastName: "Ramos",
    userType: "merchant",
    email: "pedro@email.com"
  }
];
