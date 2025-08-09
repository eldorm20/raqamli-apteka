import { createContext, useContext } from 'react';

export type Language = 'en' | 'ru' | 'uz';

export interface Translations {
  // Navigation
  home: string;
  pharmacies: string;
  medicines: string;
  orders: string;
  cart: string;
  dashboard: string;
  login: string;
  register: string;
  logout: string;

  // Homepage
  welcomeTitle: string;
  welcomeSubtitle: string;
  findMedicines: string;
  trustedPharmacies: string;
  featuredPharmacies: string;
  popularMedicines: string;
  viewAll: string;
  getStarted: string;

  // Auth
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  username: string;
  confirmPassword: string;
  loginButton: string;
  registerButton: string;
  alreadyHaveAccount: string;
  dontHaveAccount: string;
  loginHere: string;
  registerHere: string;

  // Pharmacy
  verified: string;
  rating: string;
  deliveryTime: string;
  viewPharmacy: string;
  pharmacyDirectory: string;
  findTrustedPharmacies: string;
  sortBy: string;
  newest: string;
  oldest: string;
  highestRated: string;
  fastestDelivery: string;

  // Medicines
  searchMedicines: string;
  allCategories: string;
  prescription: string;
  otc: string;
  vitamins: string;
  supplements: string;
  price: string;
  inStock: string;
  requiresPrescription: string;
  addToCart: string;
  searchPlaceholder: string;

  // Cart
  shoppingCart: string;
  cartEmpty: string;
  cartEmptyDesc: string;
  browseMedicines: string;
  orderItems: string;
  checkoutDetails: string;
  deliveryAddress: string;
  contactNumber: string;
  paymentMethod: string;
  cash: string;
  click: string;
  payme: string;
  orderSummary: string;
  subtotal: string;
  deliveryFee: string;
  total: string;
  placeOrder: string;
  
  // Orders
  myOrders: string;
  noOrders: string;
  noOrdersDesc: string;
  startShopping: string;
  activeOrders: string;
  orderHistory: string;
  orderDetails: string;
  deliveryInfo: string;
  items: string;

  // Dashboard
  welcome: string;
  totalOrders: string;
  completedOrders: string;
  totalSpent: string;
  recentOrders: string;
  quickActions: string;
  viewPharmacies: string;
  trackOrders: string;
  healthTips: string;

  // Common
  loading: string;
  error: string;
  save: string;
  cancel: string;
  delete: string;
  edit: string;
  update: string;
  search: string;
  filter: string;
  clear: string;
  back: string;
  next: string;
  previous: string;
  close: string;
  continue: string;
  required: string;
  optional: string;
  yes: string;
  no: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    // Navigation
    home: 'Home',
    pharmacies: 'Pharmacies',
    medicines: 'Medicines',
    orders: 'Orders',
    cart: 'Cart',
    dashboard: 'Dashboard',
    login: 'Login',
    register: 'Register',
    logout: 'Logout',

    // Homepage
    welcomeTitle: 'Your Health, Delivered',
    welcomeSubtitle: 'Access verified pharmacies and authentic medicines with fast, reliable delivery across Uzbekistan',
    findMedicines: 'Find Medicines',
    trustedPharmacies: 'Trusted Pharmacies',
    featuredPharmacies: 'Featured Pharmacies',
    popularMedicines: 'Popular Medicines',
    viewAll: 'View All',
    getStarted: 'Get Started',

    // Auth
    email: 'Email',
    password: 'Password',
    firstName: 'First Name',
    lastName: 'Last Name',
    phone: 'Phone',
    address: 'Address',
    username: 'Username',
    confirmPassword: 'Confirm Password',
    loginButton: 'Login',
    registerButton: 'Create Account',
    alreadyHaveAccount: 'Already have an account?',
    dontHaveAccount: "Don't have an account?",
    loginHere: 'Login here',
    registerHere: 'Register here',

    // Pharmacy
    verified: 'Verified',
    rating: 'Rating',
    deliveryTime: 'Delivery Time',
    viewPharmacy: 'View Pharmacy',
    pharmacyDirectory: 'Pharmacy Directory',
    findTrustedPharmacies: 'Find trusted pharmacies near you',
    sortBy: 'Sort by',
    newest: 'Newest',
    oldest: 'Oldest',
    highestRated: 'Highest Rated',
    fastestDelivery: 'Fastest Delivery',

    // Medicines
    searchMedicines: 'Search medicines...',
    allCategories: 'All Categories',
    prescription: 'Prescription',
    otc: 'Over-the-Counter',
    vitamins: 'Vitamins',
    supplements: 'Supplements',
    price: 'Price',
    inStock: 'In Stock',
    requiresPrescription: 'Requires Prescription',
    addToCart: 'Add to Cart',
    searchPlaceholder: 'Search by medicine name or manufacturer...',

    // Cart
    shoppingCart: 'Shopping Cart',
    cartEmpty: 'Your cart is empty',
    cartEmptyDesc: 'Add some medicines to get started!',
    browseMedicines: 'Browse Medicines',
    orderItems: 'Order Items',
    checkoutDetails: 'Checkout Details',
    deliveryAddress: 'Delivery Address',
    contactNumber: 'Contact Number',
    paymentMethod: 'Payment Method',
    cash: 'Cash on Delivery',
    click: 'Click',
    payme: 'Payme',
    orderSummary: 'Order Summary',
    subtotal: 'Subtotal',
    deliveryFee: 'Delivery Fee',
    total: 'Total',
    placeOrder: 'Place Order',

    // Orders
    myOrders: 'My Orders',
    noOrders: 'No orders yet',
    noOrdersDesc: "You haven't placed any orders yet. Start shopping to see your orders here!",
    startShopping: 'Start Shopping',
    activeOrders: 'Active Orders',
    orderHistory: 'Order History',
    orderDetails: 'Order Details',
    deliveryInfo: 'Delivery Information',
    items: 'Items',

    // Dashboard
    welcome: 'Welcome back',
    totalOrders: 'Total Orders',
    completedOrders: 'Completed',
    totalSpent: 'Total Spent',
    recentOrders: 'Recent Orders',
    quickActions: 'Quick Actions',
    viewPharmacies: 'View Pharmacies',
    trackOrders: 'Track Orders',
    healthTips: 'Health Tips',

    // Common
    loading: 'Loading...',
    error: 'Error',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    update: 'Update',
    search: 'Search',
    filter: 'Filter',
    clear: 'Clear',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    close: 'Close',
    continue: 'Continue',
    required: 'Required',
    optional: 'Optional',
    yes: 'Yes',
    no: 'No',
  },

  ru: {
    // Navigation
    home: 'Главная',
    pharmacies: 'Аптеки',
    medicines: 'Лекарства',
    orders: 'Заказы',
    cart: 'Корзина',
    dashboard: 'Панель',
    login: 'Войти',
    register: 'Регистрация',
    logout: 'Выйти',

    // Homepage
    welcomeTitle: 'Ваше здоровье, доставлено',
    welcomeSubtitle: 'Доступ к проверенным аптекам и подлинным лекарствам с быстрой и надежной доставкой по Узбекистану',
    findMedicines: 'Найти лекарства',
    trustedPharmacies: 'Проверенные аптеки',
    featuredPharmacies: 'Рекомендуемые аптеки',
    popularMedicines: 'Популярные лекарства',
    viewAll: 'Смотреть все',
    getStarted: 'Начать',

    // Auth
    email: 'Электронная почта',
    password: 'Пароль',
    firstName: 'Имя',
    lastName: 'Фамилия',
    phone: 'Телефон',
    address: 'Адрес',
    username: 'Имя пользователя',
    confirmPassword: 'Подтвердите пароль',
    loginButton: 'Войти',
    registerButton: 'Создать аккаунт',
    alreadyHaveAccount: 'Уже есть аккаунт?',
    dontHaveAccount: 'Нет аккаунта?',
    loginHere: 'Войти здесь',
    registerHere: 'Зарегистрироваться здесь',

    // Pharmacy
    verified: 'Проверено',
    rating: 'Рейтинг',
    deliveryTime: 'Время доставки',
    viewPharmacy: 'Посмотреть аптеку',
    pharmacyDirectory: 'Каталог аптек',
    findTrustedPharmacies: 'Найти проверенные аптеки рядом с вами',
    sortBy: 'Сортировать по',
    newest: 'Новейшие',
    oldest: 'Старые',
    highestRated: 'Высокий рейтинг',
    fastestDelivery: 'Быстрая доставка',

    // Medicines
    searchMedicines: 'Поиск лекарств...',
    allCategories: 'Все категории',
    prescription: 'Рецептурные',
    otc: 'Безрецептурные',
    vitamins: 'Витамины',
    supplements: 'БАДы',
    price: 'Цена',
    inStock: 'В наличии',
    requiresPrescription: 'Требует рецепт',
    addToCart: 'В корзину',
    searchPlaceholder: 'Поиск по названию лекарства или производителю...',

    // Cart
    shoppingCart: 'Корзина покупок',
    cartEmpty: 'Ваша корзина пуста',
    cartEmptyDesc: 'Добавьте лекарства, чтобы начать!',
    browseMedicines: 'Просмотреть лекарства',
    orderItems: 'Товары в заказе',
    checkoutDetails: 'Детали заказа',
    deliveryAddress: 'Адрес доставки',
    contactNumber: 'Контактный номер',
    paymentMethod: 'Способ оплаты',
    cash: 'Наличными при доставке',
    click: 'Click',
    payme: 'Payme',
    orderSummary: 'Сводка заказа',
    subtotal: 'Промежуточный итог',
    deliveryFee: 'Стоимость доставки',
    total: 'Итого',
    placeOrder: 'Оформить заказ',

    // Orders
    myOrders: 'Мои заказы',
    noOrders: 'Нет заказов',
    noOrdersDesc: 'Вы еще не сделали ни одного заказа. Начните покупки, чтобы увидеть ваши заказы здесь!',
    startShopping: 'Начать покупки',
    activeOrders: 'Активные заказы',
    orderHistory: 'История заказов',
    orderDetails: 'Детали заказа',
    deliveryInfo: 'Информация о доставке',
    items: 'Товары',

    // Dashboard
    welcome: 'Добро пожаловать',
    totalOrders: 'Всего заказов',
    completedOrders: 'Выполнено',
    totalSpent: 'Всего потрачено',
    recentOrders: 'Последние заказы',
    quickActions: 'Быстрые действия',
    viewPharmacies: 'Посмотреть аптеки',
    trackOrders: 'Отслеживать заказы',
    healthTips: 'Советы по здоровью',

    // Common
    loading: 'Загрузка...',
    error: 'Ошибка',
    save: 'Сохранить',
    cancel: 'Отменить',
    delete: 'Удалить',
    edit: 'Редактировать',
    update: 'Обновить',
    search: 'Поиск',
    filter: 'Фильтр',
    clear: 'Очистить',
    back: 'Назад',
    next: 'Далее',
    previous: 'Предыдущий',
    close: 'Закрыть',
    continue: 'Продолжить',
    required: 'Обязательно',
    optional: 'Необязательно',
    yes: 'Да',
    no: 'Нет',
  },

  uz: {
    // Navigation
    home: 'Bosh sahifa',
    pharmacies: 'Dorixonalar',
    medicines: 'Dorilar',
    orders: 'Buyurtmalar',
    cart: 'Savat',
    dashboard: 'Panel',
    login: 'Kirish',
    register: "Ro'yxatdan o'tish",
    logout: 'Chiqish',

    // Homepage
    welcomeTitle: 'Sizning sog\'ligingiz, yetkazib beriladi',
    welcomeSubtitle: 'O\'zbekiston bo\'ylab tasdiqlangan dorixonalar va asl dori-darmonlarga tez va ishonchli yetkazib berish bilan kirish',
    findMedicines: 'Dorilarni topish',
    trustedPharmacies: 'Ishonchli dorixonalar',
    featuredPharmacies: 'Tavsiya etilgan dorixonalar',
    popularMedicines: 'Mashhur dorilar',
    viewAll: 'Barchasini ko\'rish',
    getStarted: 'Boshlash',

    // Auth
    email: 'Elektron pochta',
    password: 'Parol',
    firstName: 'Ism',
    lastName: 'Familiya',
    phone: 'Telefon',
    address: 'Manzil',
    username: 'Foydalanuvchi nomi',
    confirmPassword: 'Parolni tasdiqlang',
    loginButton: 'Kirish',
    registerButton: 'Hisob yaratish',
    alreadyHaveAccount: 'Hisobingiz bormi?',
    dontHaveAccount: 'Hisobingiz yo\'qmi?',
    loginHere: 'Bu yerda kiring',
    registerHere: 'Bu yerda ro\'yxatdan o\'ting',

    // Pharmacy
    verified: 'Tasdiqlangan',
    rating: 'Reyting',
    deliveryTime: 'Yetkazib berish vaqti',
    viewPharmacy: 'Dorixonani ko\'rish',
    pharmacyDirectory: 'Dorixonalar katalogi',
    findTrustedPharmacies: 'Yaqiningizdagi ishonchli dorixonalarni toping',
    sortBy: 'Saralash',
    newest: 'Eng yangi',
    oldest: 'Eng eski',
    highestRated: 'Eng yuqori reyting',
    fastestDelivery: 'Eng tez yetkazib berish',

    // Medicines
    searchMedicines: 'Dorilarni qidirish...',
    allCategories: 'Barcha toifalar',
    prescription: 'Retsept bo\'yicha',
    otc: 'Retseptsiz',
    vitamins: 'Vitaminlar',
    supplements: 'Qo\'shimchalar',
    price: 'Narx',
    inStock: 'Mavjud',
    requiresPrescription: 'Retsept talab qiladi',
    addToCart: 'Savatga qo\'shish',
    searchPlaceholder: 'Dori nomi yoki ishlab chiqaruvchi bo\'yicha qidiring...',

    // Cart
    shoppingCart: 'Xarid savati',
    cartEmpty: 'Savatingiz bo\'sh',
    cartEmptyDesc: 'Boshlash uchun dorilar qo\'shing!',
    browseMedicines: 'Dorilarni ko\'rish',
    orderItems: 'Buyurtma elementlari',
    checkoutDetails: 'Buyurtma tafsilotlari',
    deliveryAddress: 'Yetkazib berish manzili',
    contactNumber: 'Aloqa raqami',
    paymentMethod: 'To\'lov usuli',
    cash: 'Yetkazib berishda naqd',
    click: 'Click',
    payme: 'Payme',
    orderSummary: 'Buyurtma xulosasi',
    subtotal: 'Oraliq jami',
    deliveryFee: 'Yetkazib berish narxi',
    total: 'Jami',
    placeOrder: 'Buyurtma berish',

    // Orders
    myOrders: 'Mening buyurtmalarim',
    noOrders: 'Hali buyurtmalar yo\'q',
    noOrdersDesc: 'Siz hali hech qanday buyurtma bermagan. Bu yerda buyurtmalarni ko\'rish uchun xarid qilishni boshlang!',
    startShopping: 'Xarid qilishni boshlash',
    activeOrders: 'Faol buyurtmalar',
    orderHistory: 'Buyurtmalar tarixi',
    orderDetails: 'Buyurtma tafsilotlari',
    deliveryInfo: 'Yetkazib berish ma\'lumotlari',
    items: 'Elementlar',

    // Dashboard
    welcome: 'Xush kelibsiz',
    totalOrders: 'Jami buyurtmalar',
    completedOrders: 'Tugallangan',
    totalSpent: 'Jami sarflangan',
    recentOrders: 'So\'nggi buyurtmalar',
    quickActions: 'Tez harakatlar',
    viewPharmacies: 'Dorixonalarni ko\'rish',
    trackOrders: 'Buyurtmalarni kuzatish',
    healthTips: 'Salomatlik maslahatlari',

    // Common
    loading: 'Yuklanmoqda...',
    error: 'Xato',
    save: 'Saqlash',
    cancel: 'Bekor qilish',
    delete: 'O\'chirish',
    edit: 'Tahrirlash',
    update: 'Yangilash',
    search: 'Qidirish',
    filter: 'Filtr',
    clear: 'Tozalash',
    back: 'Orqaga',
    next: 'Keyingi',
    previous: 'Oldingi',
    close: 'Yopish',
    continue: 'Davom etish',
    required: 'Majburiy',
    optional: 'Ixtiyoriy',
    yes: 'Ha',
    no: 'Yo\'q',
  },
};

export const LanguageContext = createContext<{
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}>({
  language: 'en',
  setLanguage: () => {},
  t: translations.en,
});

export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};

export const getLanguageFlag = (lang: Language) => {
  switch (lang) {
    case 'en': return '🇺🇸';
    case 'ru': return '🇷🇺';
    case 'uz': return '🇺🇿';
    default: return '🇺🇸';
  }
};

export const getLanguageName = (lang: Language) => {
  switch (lang) {
    case 'en': return 'English';
    case 'ru': return 'Русский';
    case 'uz': return 'O\'zbekcha';
    default: return 'English';
  }
};