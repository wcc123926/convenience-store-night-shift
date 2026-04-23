// 游戏配置
const GAME_CONFIG = {
    // 游戏时长（秒）
    GAME_DURATION: 180,
    
    // 初始满意度
    INITIAL_SATISFACTION: 100,
    
    // 初始分数
    INITIAL_SCORE: 0,
    
    // 初始营业额
    INITIAL_REVENUE: 0,
    
    // 商品生成间隔（毫秒）
    ITEM_SPAWN_INTERVAL: 5000,
    
    // 任务生成间隔（毫秒）
    TASK_SPAWN_INTERVAL: 8000,
    
    // 每个货架的默认容量
    DEFAULT_SHELF_CAPACITY: 5,
    
    // 正确放置商品的分数奖励
    CORRECT_PLACE_SCORE: 10,
    
    // 正确放置商品的营业额奖励
    CORRECT_PLACE_REVENUE: 5,
    
    // 放错商品的分数惩罚
    WRONG_PLACE_SCORE: -15,
    
    // 放错商品的满意度惩罚
    WRONG_PLACE_SATISFACTION: -5,
    
    // 任务完成的分数奖励
    TASK_COMPLETE_SCORE: 25,
    
    // 任务完成的营业额奖励
    TASK_COMPLETE_REVENUE: 15,
    
    // 任务完成的满意度奖励
    TASK_COMPLETE_SATISFACTION: 5,
    
    // 任务超时的分数惩罚
    TASK_TIMEOUT_SCORE: -20,
    
    // 任务超时的满意度惩罚
    TASK_TIMEOUT_SATISFACTION: -8,
    
    // 拖拽超时的分数惩罚
    DRAG_TIMEOUT_SCORE: -5,
    
    // 满意度恢复速率（每秒）
    SATISFACTION_DECAY_RATE: 0.5,
    
    // 任务紧急阈值（秒）
    TASK_URGENT_THRESHOLD: 15,
    
    // 最大任务数量
    MAX_TASKS: 5,
    
    // 最大待上架商品数量
    MAX_ITEMS: 8
};

// 商品分类和对应货架
const CATEGORIES = {
    SNACKS: {
        id: 'snacks',
        name: '零食区',
        icon: '🍪',
        color: '#ff9f43',
        items: [
            { id: 'potato_chips', name: '薯片', icon: '🥔', price: 8 },
            { id: 'cookie', name: '饼干', icon: '🍪', price: 6 },
            { id: 'candy', name: '糖果', icon: '🍬', price: 5 },
            { id: 'chocolate', name: '巧克力', icon: '🍫', price: 12 },
            { id: 'nuts', name: '坚果', icon: '🥜', price: 15 }
        ]
    },
    BEVERAGES: {
        id: 'beverages',
        name: '饮料区',
        icon: '🥤',
        color: '#54a0ff',
        items: [
            { id: 'cola', name: '可乐', icon: '🥤', price: 4 },
            { id: 'juice', name: '果汁', icon: '🧃', price: 6 },
            { id: 'water', name: '矿泉水', icon: '💧', price: 2 },
            { id: 'coffee', name: '咖啡', icon: '☕', price: 8 },
            { id: 'tea', name: '茶饮料', icon: '🍵', price: 5 }
        ]
    },
    FROZEN: {
        id: 'frozen',
        name: '冷冻区',
        icon: '🧊',
        color: '#0abde3',
        items: [
            { id: 'ice_cream', name: '冰淇淋', icon: '🍦', price: 10 },
            { id: 'frozen_meal', name: '冷冻食品', icon: '🥡', price: 18 },
            { id: 'ice_cube', name: '冰块', icon: '🧊', price: 3 },
            { id: 'frozen_vegetables', name: '冷冻蔬菜', icon: '🥦', price: 12 }
        ]
    },
    DAILY: {
        id: 'daily',
        name: '日用品',
        icon: '🧴',
        color: '#5f27cd',
        items: [
            { id: 'toothpaste', name: '牙膏', icon: '🪥', price: 15 },
            { id: 'shampoo', name: '洗发水', icon: '🧴', price: 25 },
            { id: 'soap', name: '肥皂', icon: '🧼', price: 8 },
            { id: 'tissue', name: '纸巾', icon: '🧻', price: 6 }
        ]
    },
    FOOD: {
        id: 'food',
        name: '熟食区',
        icon: '🍱',
        color: '#ee5a24',
        items: [
            { id: 'instant_noodle', name: '方便面', icon: '🍜', price: 8 },
            { id: 'sandwich', name: '三明治', icon: '🥪', price: 12 },
            { id: 'bento', name: '便当', icon: '🍱', price: 25 },
            { id: 'hot_dog', name: '热狗', icon: '🌭', price: 10 }
        ]
    }
};

// 任务类型
const TASK_TYPES = {
    RESTOCK: {
        id: 'restock',
        name: '补货任务',
        icon: '📦',
        description: '货架{category}需要补货',
        baseTime: 60,
        rewardMultiplier: 1.2
    },
    EXPIRING: {
        id: 'expiring',
        name: '临期任务',
        icon: '⏰',
        description: '{item}即将过期',
        baseTime: 45,
        rewardMultiplier: 1.5
    },
    OUT_OF_STOCK: {
        id: 'out_of_stock',
        name: '缺货任务',
        icon: '❌',
        description: '{item}缺货了',
        baseTime: 30,
        rewardMultiplier: 2.0
    }
};

// 游戏状态枚举
const GAME_STATES = {
    HOME: 'home',
    PLAYING: 'playing',
    PAUSED: 'paused',
    ENDED: 'ended'
};

// 导出配置（用于其他文件使用）
window.GAME_CONFIG = GAME_CONFIG;
window.CATEGORIES = CATEGORIES;
window.TASK_TYPES = TASK_TYPES;
window.GAME_STATES = GAME_STATES;