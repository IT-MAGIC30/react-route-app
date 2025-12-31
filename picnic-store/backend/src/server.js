const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const app = express();


app.use(helmet());
app.use(compression());
app.use(morgan('dev'));
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5000'],
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));


const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    max: 100,
    message: { error: 'Слишком много запросов. Попробуйте позже.' }
});
app.use('/api/', limiter);




app.get('/', (req, res) => {
    res.json({
        success: true,
        message: '🏕️ Добро пожаловать в Picnic Store API!',
        version: '1.0.0',
        description: 'Backend API для интернет-магазина товаров для пикника и туризма',
        author: 'Picnic Store Team',
        endpoints: {
            api: {
                root: '/api',
                health: '/api/health',
                products: '/api/products',
                categories: '/api/categories',
                auth: '/api/auth',
                users: '/api/users',
                orders: '/api/orders',
                cart: '/api/cart',
                blog: '/api/blog',
                uploads: '/uploads'
            },
            documentation: 'Посетите /api для полного списка API'
        },
        status: 'active',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// 2. Информация об API
app.get('/api', (req, res) => {
    res.json({
        success: true,
        api: 'Picnic Store REST API',
        version: '1.0.0',
        baseUrl: `${req.protocol}://${req.get('host')}/api`,
        endpoints: {
            // Аутентификация
            auth: {
                register: 'POST   /api/auth/register',
                login: 'POST   /api/auth/login',
                logout: 'POST   /api/auth/logout',
                refresh: 'POST   /api/auth/refresh'
            },
            // Товары
            products: {
                getAll: 'GET    /api/products',
                getById: 'GET    /api/products/:id',
                create: 'POST   /api/products (admin)',
                update: 'PUT    /api/products/:id (admin)',
                delete: 'DELETE /api/products/:id (admin)',
                search: 'GET    /api/products/search?q=...',
                filter: 'GET    /api/products/filter?category=...'
            },
            // Пользователи
            users: {
                profile: 'GET    /api/users/profile',
                update: 'PUT    /api/users/profile',
                orders: 'GET    /api/users/orders'
            },
            // Заказы
            orders: {
                create: 'POST   /api/orders',
                get: 'GET    /api/orders/:id',
                history: 'GET    /api/orders/user/:userId',
                update: 'PUT    /api/orders/:id (admin)'
            },
            // Блог
            blog: {
                posts: 'GET    /api/blog',
                post: 'GET    /api/blog/:id',
                create: 'POST   /api/blog (admin)'
            },
            // Системные
            system: {
                health: 'GET    /api/health',
                status: 'GET    /api/status',
                config: 'GET    /api/config (admin)'
            }
        }
    });
});

// 3. Проверка здоровья сервера
app.get('/api/health', (req, res) => {
    const health = {
        success: true,
        status: 'OK',
        service: 'Picnic Store Backend',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        environment: process.env.NODE_ENV || 'development',
        nodeVersion: process.version,
        platform: process.platform
    };
    
    // Проверка подключения к MongoDB
    if (mongoose.connection.readyState === 1) {
        health.database = {
            status: 'connected',
            name: mongoose.connection.name,
            host: mongoose.connection.host,
            models: Object.keys(mongoose.connection.models)
        };
    } else {
        health.database = {
            status: 'disconnected',
            message: 'MongoDB не подключена'
        };
    }
    
    res.json(health);
});

// 4. Статус сервера
app.get('/api/status', (req, res) => {
    res.json({
        success: true,
        online: true,
        serverTime: new Date().toISOString(),
        requests: {
            total: req.app.get('requestCount') || 0
        }
    });
});

// ========== ПОДКЛЮЧЕНИЕ К БАЗЕ ДАННЫХ ==========
const connectDB = async () => {
    try {
        if (process.env.MONGODB_URI) {
            await mongoose.connect(process.env.MONGDB_URI, {
                useNewUrlParser: true,
                useUnifiedTopology: true,
            });
            console.log('✅ MongoDB подключена успешно');
            return true;
        } else {
            console.log('⚠️  MONGODB_URI не указан, работаем без базы данных');
            return false;
        }
    } catch (error) {
        console.error('❌ Ошибка подключения к MongoDB:', error.message);
        console.log('⚠️  Продолжаем работу без базы данных');
        return false;
    }
};




app.get('/api/products', async (req, res) => {
    try {
        const products = [
            {
                _id: '1',
                name: 'Палатка 4-местная "Camping Pro"',
                price: 12990,
                category: 'tents',
                description: 'Прочная и водонепроницаемая палатка для всей семьи. Идеально подходит для кемпинга и пикников.',
                images: ['https://via.placeholder.com/400x300/2d5a27/ffffff?text=Палатка'],
                stock: 15,
                rating: 4.5,
                reviews: 12,
                specifications: {
                    weight: '8.5 кг',
                    dimensions: '220x220x140 см',
                    material: 'Полиэстер 210D',
                    capacity: '4 человека',
                    season: '3 сезона'
                },
                featured: true,
                createdAt: new Date('2024-01-15')
            },
            {
                _id: '2',
                name: 'Спальный мешок комфорт -5°C',
                price: 5490,
                category: 'sleeping-bags',
                description: 'Теплый и удобный спальный мешок для холодных ночей. Температурный режим до -5°C.',
                images: ['https://via.placeholder.com/400x300/4a7c59/ffffff?text=Спальник'],
                stock: 25,
                rating: 4.7,
                reviews: 8,
                specifications: {
                    weight: '2.3 кг',
                    dimensions: '75x210 см',
                    material: 'Нейлон, синтепон',
                    season: '4 сезона'
                },
                featured: true,
                createdAt: new Date('2024-02-10')
            },
            {
                _id: '3',
                name: 'Набор для пикника на 4 персоны',
                price: 3490,
                category: 'tableware',
                description: 'Полный набор посуды для пикника: тарелки, стаканы, столовые приборы.',
                images: ['https://via.placeholder.com/400x300/e8b954/000000?text=Посуда'],
                stock: 30,
                rating: 4.3,
                reviews: 15,
                specifications: {
                    material: 'Пластик, нержавеющая сталь',
                    pieces: '24 предмета',
                    weight: '3.2 кг'
                },
                featured: true,
                createdAt: new Date('2024-01-20')
            },
            {
                _id: '4',
                name: 'Походный складной стул',
                price: 1890,
                category: 'furniture',
                description: 'Удобный складной стул для пикника и кемпинга. Легкий и компактный.',
                images: ['https://via.placeholder.com/400x300/5d4037/ffffff?text=Стул'],
                stock: 50,
                rating: 4.6,
                reviews: 21,
                specifications: {
                    weight: '1.8 кг',
                    maxWeight: '120 кг',
                    material: 'Сталь, ткань 600D',
                    foldedSize: '85x12x12 см'
                },
                featured: false,
                createdAt: new Date('2024-02-05')
            }
        ];

        // Фильтрация и пагинация
        const { category, minPrice, maxPrice, page = 1, limit = 10 } = req.query;
        let filteredProducts = [...products];

        if (category) {
            filteredProducts = filteredProducts.filter(p => p.category === category);
        }
        if (minPrice) {
            filteredProducts = filteredProducts.filter(p => p.price >= parseInt(minPrice));
        }
        if (maxPrice) {
            filteredProducts = filteredProducts.filter(p => p.price <= parseInt(maxPrice));
        }

        const startIndex = (parseInt(page) - 1) * parseInt(limit);
        const endIndex = startIndex + parseInt(limit);
        const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

        res.json({
            success: true,
            count: filteredProducts.length,
            totalPages: Math.ceil(filteredProducts.length / parseInt(limit)),
            currentPage: parseInt(page),
            data: paginatedProducts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Ошибка при получении товаров',
            error: error.message
        });
    }
});


app.get('/api/products/:id', (req, res) => {
    const products = [
        { _id: '1', name: 'Палатка 4-местная', price: 12990 },
        { _id: '2', name: 'Спальный мешок', price: 5490 },
        { _id: '3', name: 'Набор для пикника', price: 3490 },
        { _id: '4', name: 'Походный стул', price: 1890 }
    ];
    
    const product = products.find(p => p._id === req.params.id);
    
    if (product) {
        res.json({
            success: true,
            data: product
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Товар не найден'
        });
    }
});


app.get('/api/categories', (req, res) => {
    const categories = [
        { id: 'tents', name: 'Палатки', count: 15, image: 'https://via.placeholder.com/200x150/2d5a27/ffffff?text=Палатки' },
        { id: 'sleeping-bags', name: 'Спальные мешки', count: 25, image: 'https://via.placeholder.com/200x150/4a7c59/ffffff?text=Спальники' },
        { id: 'furniture', name: 'Мебель для кемпинга', count: 30, image: 'https://via.placeholder.com/200x150/5d4037/ffffff?text=Мебель' },
        { id: 'tableware', name: 'Посуда для пикника', count: 45, image: 'https://via.placeholder.com/200x150/e8b954/000000?text=Посуда' },
        { id: 'cooking', name: 'Приготовление пищи', count: 20, image: 'https://via.placeholder.com/200x150/8d6e63/ffffff?text=Кухня' },
        { id: 'lighting', name: 'Освещение', count: 18, image: 'https://via.placeholder.com/200x150/2d5a27/ffffff?text=Свет' }
    ];
    
    res.json({
        success: true,
        count: categories.length,
        data: categories
    });
});


app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    
    if (email === 'test@example.com' && password === 'password') {
        res.json({
            success: true,
            user: {
                _id: '1',
                name: 'Тестовый Пользователь',
                email: 'test@example.com',
                role: 'user'
            },
            token: 'test-jwt-token-12345'
        });
    } else {
        res.status(401).json({
            success: false,
            message: 'Неверный email или пароль'
        });
    }
});


app.get('/api/users/profile', (req, res) => {
    const token = req.headers.authorization;
    
    if (token) {
        res.json({
            success: true,
            user: {
                _id: '1',
                name: 'Иван Иванов',
                email: 'ivan@example.com',
                phone: '+7 (999) 123-45-67',
                address: {
                    street: 'ул. Примерная, д. 1',
                    city: 'Москва',
                    postalCode: '123456'
                },
                role: 'user',
                createdAt: new Date('2024-01-01')
            }
        });
    } else {
        res.status(401).json({
            success: false,
            message: 'Требуется авторизация'
        });
    }
});


app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


try {
    const fs = require('fs');
    
    
    const routesPath = path.join(__dirname, 'routes');
    if (fs.existsSync(routesPath)) {
        const routeFiles = fs.readdirSync(routesPath);
        
        routeFiles.forEach(file => {
            if (file.endsWith('.js')) {
                const routeName = file.replace('.js', '');
                const routePath = `./routes/${file}`;
                
                try {
                    const router = require(routePath);
                    app.use(`/api/${routeName.replace('.routes', '')}`, router);
                    console.log(`✅ Маршрут подключен: /api/${routeName.replace('.routes', '')}`);
                } catch (error) {
                    console.log(`⚠️  Не удалось загрузить маршрут ${file}:`, error.message);
                }
            }
        });
    }
} catch (error) {
    console.log('Папка routes не найдена, используем тестовые маршруты');
}


app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Not Found',
        message: `Маршрут '${req.originalUrl}' не найден`,
        availableRoutes: [
            'GET    /',
            'GET    /api',
            'GET    /api/health',
            'GET    /api/status',
            'GET    /api/products',
            'GET    /api/products/:id',
            'GET    /api/categories',
            'POST   /api/auth/login',
            'GET    /api/users/profile',
            'GET    /uploads/:filename'
        ],
        suggestion: 'Проверьте правильность URL или посетите /api для списка всех маршрутов'
    });
});


app.use((err, req, res, next) => {
    console.error('🔥 Ошибка сервера:', err.stack);
    
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Внутренняя ошибка сервера';
    
    res.status(statusCode).json({
        success: false,
        message: message,
        ...(process.env.NODE_ENV === 'development' && { 
            stack: err.stack,
            error: err.toString() 
        })
    });
});


const startServer = async () => {
    try {
        const dbConnected = await connectDB();
        
        const PORT = process.env.PORT || 5000;
        
        app.listen(PORT, () => {
            console.log('='.repeat(60));
            console.log(`🚀 Сервер запущен на порту ${PORT}`);
            console.log(`🌐 Основной URL: http://localhost:${PORT}`);
            console.log(`📊 API URL: http://localhost:${PORT}/api`);
            console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
            console.log(`🗄️  База данных: ${dbConnected ? 'Подключена' : 'Не используется'}`);
            console.log(`⚙️  Режим: ${process.env.NODE_ENV || 'development'}`);
            console.log('='.repeat(60));
            console.log('\n📋 Тестовые учетные данные:');
            console.log('   Email: test@example.com');
            console.log('   Password: password');
            console.log('\n📍 Откройте браузер: http://localhost:' + PORT);
        });
    } catch (error) {
        console.error('❌ Ошибка запуска сервера:', error);
        process.exit(1);
    }
};

startServer();