import { createContext, useContext, useState, useEffect } from 'react';

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations: Record<string, Record<string, string>> = {
  en: {
    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.qr_codes': 'QR Codes',
    'nav.analytics': 'Analytics',
    'nav.admin': 'Admin',
    'nav.api_docs': 'API Docs',
    'nav.profile': 'Profile',
    'nav.logout': 'Logout',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.create': 'Create',
    'common.search': 'Search',
    'common.name': 'Name',
    'common.email': 'Email',
    'common.password': 'Password',
    'common.confirm_password': 'Confirm Password',
    'common.full_name': 'Full Name',
    
    // Dashboard
    'dashboard.title': 'Dashboard',
    'dashboard.description': 'Welcome back! Here\'s your QR code analytics overview.',
    'dashboard.total_qr_codes': 'Total QR Codes',
    'dashboard.total_scans': 'Total Scans',
    'dashboard.monthly_scans': 'Monthly Scans',
    'dashboard.remaining_quota': 'Remaining Quota',
    'dashboard.recent_activity': 'Recent Activity',
    'dashboard.quick_stats': 'Quick Stats',
    'dashboard.scan_trends': 'Scan Trends (7 days)',
    
    // QR Codes
    'qr.title': 'QR Codes',
    'qr.description': 'Create and manage your QR codes with detailed analytics',
    'qr.create_new': 'Create New QR Code',
    'qr.destination_url': 'Destination URL',
    'qr.category': 'Category',
    'qr.scan_count': 'Scans',
    'qr.created_at': 'Created',
    'qr.status': 'Status',
    'qr.active': 'Active',
    'qr.inactive': 'Inactive',
    'qr.actions': 'Actions',
    'qr.edit': 'Edit',
    'qr.delete': 'Delete',
    'qr.view_analytics': 'View Analytics',
    'qr.no_codes': 'No QR codes found',
    'qr.create_first': 'Create your first QR code to get started',
    
    // Analytics
    'analytics.title': 'Analytics',
    'analytics.description': 'Comprehensive analytics and insights for your QR codes',
    'analytics.overview': 'Overview',
    'analytics.scan_trends': 'Scan Trends',
    'analytics.device_breakdown': 'Device Breakdown',
    'analytics.top_qr_codes': 'Top QR Codes',
    'analytics.recent_scans': 'Recent Scans',
    'analytics.country': 'Country',
    'analytics.city': 'City',
    'analytics.device': 'Device',
    'analytics.browser': 'Browser',
    'analytics.scanned_at': 'Scanned At',
    'analytics.no_data': 'No analytics data available',
    'analytics.generate_scans': 'Generate some scans to see analytics data',
    
    // Admin
    'admin.title': 'Admin Panel',
    'admin.description': 'Manage users, activation keys, and system settings.',
    'admin.users': 'Users',
    'admin.activation_keys': 'Activation Keys',
    'admin.notifications': 'Notifications',
    'admin.system_stats': 'System Statistics',
    'admin.total_users': 'Total Users',
    'admin.total_activation_keys': 'Total Activation Keys',
    'admin.role': 'Role',
    'admin.quota': 'Quota',
    'admin.used_quota': 'Used Quota',
    'admin.created_at': 'Created At',
    
    // Auth
    'auth.login': 'Login',
    'auth.register': 'Register',
    'auth.logout': 'Logout',
    'auth.welcome_back': 'Welcome Back',
    'auth.sign_in_account': 'Sign in to your account',
    'auth.create_account': 'Create your account',
    'auth.already_have_account': 'Already have an account?',
    'auth.dont_have_account': 'Don\'t have an account?',
    'auth.login_success': 'Logged in successfully',
    'auth.register_success': 'Account created successfully',
    'auth.invalid_credentials': 'Invalid credentials',
    
    // API Docs
    'docs.title': 'API Documentation',
    'docs.description': 'Comprehensive API reference organized by category with detailed examples for integration.',
    'docs.authentication': 'Authentication',
    'docs.auth_description': 'All API requests (except public QR redirect and register/login) require authentication using a Bearer token.',
    'docs.auth_note': 'Admin endpoints use the same JWT token from login. The system automatically checks if the user has admin privileges.',
    'docs.copied': 'Copied!',
    'docs.curl_copied': 'cURL command copied to clipboard',
    'docs.navigation.title': 'Navigation',
    
    // Language
    'language.english': 'English',
    'language.russian': 'Русский',
    'language.switch_to_russian': 'Switch to Russian',
    'language.switch_to_english': 'Switch to English',
  },
  ru: {
    // Navigation
    'nav.dashboard': 'Панель управления',
    'nav.qr_codes': 'QR коды',
    'nav.analytics': 'Аналитика',
    'nav.admin': 'Админ',
    'nav.api_docs': 'API документация',
    'nav.profile': 'Профиль',
    'nav.logout': 'Выйти',
    
    // Common
    'common.loading': 'Загрузка...',
    'common.error': 'Ошибка',
    'common.success': 'Успешно',
    'common.cancel': 'Отмена',
    'common.save': 'Сохранить',
    'common.delete': 'Удалить',
    'common.edit': 'Редактировать',
    'common.create': 'Создать',
    'common.search': 'Поиск',
    'common.name': 'Название',
    'common.email': 'Email',
    'common.password': 'Пароль',
    'common.confirm_password': 'Подтвердите пароль',
    'common.full_name': 'Полное имя',
    
    // Dashboard
    'dashboard.title': 'Панель управления',
    'dashboard.description': 'Добро пожаловать! Вот обзор аналитики ваших QR кодов.',
    'dashboard.total_qr_codes': 'Всего QR кодов',
    'dashboard.total_scans': 'Всего сканирований',
    'dashboard.monthly_scans': 'Сканирований в месяце',
    'dashboard.remaining_quota': 'Оставшаяся квота',
    'dashboard.recent_activity': 'Последняя активность',
    'dashboard.quick_stats': 'Быстрая статистика',
    'dashboard.scan_trends': 'Тренд сканирований (7 дней)',
    
    // QR Codes
    'qr.title': 'QR коды',
    'qr.description': 'Создавайте и управляйте своими QR кодами с подробной аналитикой',
    'qr.create_new': 'Создать новый QR код',
    'qr.destination_url': 'URL назначения',
    'qr.category': 'Категория',
    'qr.scan_count': 'Сканирований',
    'qr.created_at': 'Создан',
    'qr.status': 'Статус',
    'qr.active': 'Активен',
    'qr.inactive': 'Неактивен',
    'qr.actions': 'Действия',
    'qr.edit': 'Редактировать',
    'qr.delete': 'Удалить',
    'qr.view_analytics': 'Посмотреть аналитику',
    'qr.no_codes': 'QR коды не найдены',
    'qr.create_first': 'Создайте свой первый QR код для начала работы',
    
    // Analytics
    'analytics.title': 'Аналитика',
    'analytics.description': 'Комплексная аналитика и аналитические данные для ваших QR кодов',
    'analytics.overview': 'Обзор',
    'analytics.scan_trends': 'Тренд сканирований',
    'analytics.device_breakdown': 'Разбивка по устройствам',
    'analytics.top_qr_codes': 'Топ QR кодов',
    'analytics.recent_scans': 'Последние сканирования',
    'analytics.country': 'Страна',
    'analytics.city': 'Город',
    'analytics.device': 'Устройство',
    'analytics.browser': 'Браузер',
    'analytics.scanned_at': 'Отсканировано',
    'analytics.no_data': 'Нет данных аналитики',
    'analytics.generate_scans': 'Сгенерируйте сканирования, чтобы увидеть данные аналитики',
    
    // Admin
    'admin.title': 'Панель администратора',
    'admin.description': 'Управление пользователями, ключами активации и системными настройками.',
    'admin.users': 'Пользователи',
    'admin.activation_keys': 'Ключи активации',
    'admin.notifications': 'Уведомления',
    'admin.system_stats': 'Системная статистика',
    'admin.total_users': 'Всего пользователей',
    'admin.total_activation_keys': 'Всего ключей активации',
    'admin.role': 'Роль',
    'admin.quota': 'Квота',
    'admin.used_quota': 'Использованная квота',
    'admin.created_at': 'Создан',
    
    // Auth
    'auth.login': 'Войти',
    'auth.register': 'Зарегистрироваться',
    'auth.logout': 'Выйти',
    'auth.welcome_back': 'Добро пожаловать',
    'auth.sign_in_account': 'Войдите в свой аккаунт',
    'auth.create_account': 'Создайте свой аккаунт',
    'auth.already_have_account': 'Уже есть аккаунт?',
    'auth.dont_have_account': 'Нет аккаунта?',
    'auth.login_success': 'Вход выполнен успешно',
    'auth.register_success': 'Аккаунт создан успешно',
    'auth.invalid_credentials': 'Неверные учетные данные',
    
    // API Docs
    'docs.title': 'Документация API',
    'docs.description': 'Полная справочная документация API, организованная по категориям с подробными примерами для интеграции.',
    'docs.authentication': 'Аутентификация',
    'docs.auth_description': 'Все API запросы (кроме публичного перенаправления QR и регистрации/входа) требуют аутентификации с помощью Bearer токена.',
    'docs.auth_note': 'Административные эндпоинты используют тот же JWT токен от входа. Система автоматически проверяет, есть ли у пользователя права администратора.',
    'docs.copied': 'Скопировано!',
    'docs.curl_copied': 'cURL команда скопирована в буфер обмена',
    'docs.navigation.title': 'Навигация',
    
    // Language
    'language.english': 'English',
    'language.russian': 'Русский',
    'language.switch_to_russian': 'Переключиться на русский',
    'language.switch_to_english': 'Switch to English',
  },
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<string>(() => {
    return localStorage.getItem('language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const setLanguage = (lang: string) => {
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    return translations[language]?.[key] || translations['en']?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};